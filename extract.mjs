import {tableText} from './tables.mjs'
import { extname } from 'node:path';
import {fileURLToPath} from 'node:url'
import {majorFigure,renderRegion} from './regions.mjs'
const wasmUrl=fileURLToPath(new URL('../../wasm/',import.meta.resolve('pdfjs-dist/legacy/build/pdf.mjs'))).replaceAll('\\','/')
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import mammoth from 'mammoth';

export class ExtractionError extends Error {
  constructor(code, vi, en) {
    super(vi);
    this.code = code;
    this.english = en;
  }
}

function pageText(items) {
  let text = '';
  let previous;
  for (const item of items) {
    if (typeof item.str !== 'string') continue;
    if (item.str) {
      // Most PDF.js text items contain their own spaces. Some generators use
      // position alone, especially when switching fonts inside a single line.
      const horizontal = previous && previous.dir === 'ltr' && item.dir === 'ltr'
        && previous.transform[1] === 0 && item.transform[1] === 0;
      if (horizontal && !/\s$/.test(text) && !/^\s/.test(item.str)) {
        const height = Math.min(previous.height, item.height);
        const gap = item.transform[4] - previous.transform[4] - previous.width;
        if (height > 0 && Math.abs(item.transform[5] - previous.transform[5]) < height / 4
            && gap > height * 0.17) text += ' ';
      }
      text += item.str;
      previous = item;
    }
    if (item.hasEOL) {
      text += '\n';
      previous = undefined;
    }
  }
  return text.trim();
}

async function pdf(buffer, vision) {
  const job = getDocument({data: Uint8Array.from(buffer), useSystemFonts:true, wasmUrl, maxImageSize:25000000});
  try {
    const doc = await job.promise;
    if (doc.numPages > 200) throw new ExtractionError('pdf_pages',
      'PDF vượt quá 200 trang. Hãy chia nhỏ tài liệu.', 'This PDF exceeds 200 pages. Split it into smaller files.');
    const pages = [];
    let scans = 0;
    for (let n = 1; n <= doc.numPages; n++) {
      const page = await doc.getPage(n);
      const {items} = await page.getTextContent();
      let text = tableText(page,items) || pageText(items);
      const figure=text ? await majorFigure(page) : null
      if (!text || figure) {
        if (++scans > 20) throw new ExtractionError('ocr_pages',
          'Tối đa 20 trang cần nhận dạng ảnh mỗi lần. Hãy chia nhỏ PDF.',
          'Split the PDF into files with at most 20 pages needing OCR.')
        if(!text){
          // Render near the model's visual patch budget. Retry the original
          // scale for thin readings, without discarding the first reading.
          const {width,height}=page.getViewport({scale:1})
          const aspect=Math.max(width,height)/Math.min(width,height)
          const limit=Math.min(2100,Math.ceil(Math.sqrt(1152*aspect))*32)
          text=(await vision(await renderRegion(page,null,limit),'scan')).trim()
          if(limit<2100 && text.length<48){
            const retry=(await vision(await renderRegion(page,null,2100),'scan')).trim()
            if(retry.length>text.length)text=retry
          }
          // Official numbers may be handwritten. Re-read the header at a larger scale.
          const number=/^Số\s*:\s*([^\n/]{1,16})\/([^\s]{2,24})/imu.exec(text.slice(0,420))
          if(number && number[1].trim()){
            const {width,height}=page.getViewport({scale:1})
            const crop=await renderRegion(page,{x:0,y:0,w:width*0.63,h:height*0.26},1540)
            try{
              const digits=(await vision(crop,'serial')).trim()
              if(/^\d{1,10}$/.test(digits)&&digits!==number[1].trim()){
                text=text.replace(number[0],'Số: '+digits+'/'+number[2]+' [OCR: cần đối chiếu bản gốc / verify original]')
              }
            }catch{ /* keep the full-page reading */ }
          }
        }else{
          const image=await renderRegion(page,figure,1664)
          try{
            const table=(await vision(image,'figure')).trim()
            if(table)text+='\n\n'+table
          }catch(e){
            if(!(e instanceof ExtractionError))throw e
            text+='\n[Ảnh chưa đọc được / Image OCR unavailable]'
          }
        }
      }
      pages.push(text);
      page.cleanup();
    }
    return pages;
  } catch (e) {
    if (e.name === 'PasswordException') throw new ExtractionError('pdf_password',
      'Hãy bỏ mật khẩu PDF trước khi tải lên.', 'Remove the PDF password before uploading.');
    if (e.name === 'InvalidPDFException') throw new ExtractionError('pdf_invalid',
      'PDF không hợp lệ hoặc tệp đã bị hỏng.', 'The PDF is invalid or damaged.');
    throw e;
  } finally {
    await job.destroy();
  }
}

async function docx(buffer) {
  try {
    const {value} = await mammoth.extractRawText({buffer});
    return [value.trim()];
  } catch {
    throw new ExtractionError('docx_invalid',
      'Không đọc được tệp DOCX. Hãy kiểm tra định dạng tệp.', 'Could not read the DOCX file. Check its format.');
  }
}

function txt(buffer) {
  try {
    return [new TextDecoder('utf-8', {fatal:true}).decode(buffer).trim()];
  } catch {
    throw new ExtractionError('txt_encoding',
      'Hãy lưu tệp TXT ở dạng UTF-8.', 'Save the TXT file with UTF-8 encoding.');
  }
}

async function image(buffer, vision) {
  if (!(buffer.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex')) ||
        buffer.subarray(0,3).equals(Buffer.from('ffd8ff','hex')))) throw new ExtractionError('image_invalid',
    'Ảnh PNG hoặc JPEG không hợp lệ.', 'The PNG or JPEG image is invalid.');
  return [(await vision(buffer)).trim()];
}

const handlers = new Map(Object.entries({pdf, docx, txt, png:image, jpg:image, jpeg:image}));

export async function extract(name, buffer, vision) {
  const handler = handlers.get(extname(name).slice(1).toLowerCase());
  if (!handler) throw new ExtractionError('unsupported_file',
    'Chỉ hỗ trợ tệp PDF, DOCX, TXT, PNG và JPEG.', 'Supported formats are PDF, DOCX, TXT, PNG, and JPEG.');
  if (!buffer.length || buffer.length > 15 * 1024 * 1024) throw new ExtractionError('file_size',
    'Tệp trống hoặc vượt quá 15 MB.', 'The file is empty or exceeds 15 MB.');
  const pages = await handler(Buffer.from(buffer), vision);
  if (!pages.some(Boolean)) throw new ExtractionError('no_text',
    'Không tìm thấy văn bản trong tệp.', 'No text found in the file.');
  if (pages.reduce((sum, s) => sum + s.length, 0) > 2000000) throw new ExtractionError('text_size',
    'Tài liệu vượt quá 2 triệu ký tự.', 'The document exceeds 2 million characters.');
  return pages;
}
