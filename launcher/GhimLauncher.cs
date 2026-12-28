using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Threading;
using System.Windows.Forms;

namespace GhimLauncher
{
    internal static class Program
    {
        private static readonly bool Isolated = Environment.GetEnvironmentVariable("GHIM_ISOLATED") == "1";
        private static readonly string AppUrl = Isolated ? "http://127.0.0.1:3188" : "http://127.0.0.1:3187";
        private static Process _serverProcess;
        private static NotifyIcon _trayIcon;
        private static string _baseDir;

        [STAThread]
        private static void Main()
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);

            _baseDir = AppDomain.CurrentDomain.BaseDirectory;

            bool createdNew;
            using (var mutex = new Mutex(true, "Local\\GhimDocumentAssistant_SingleInstance" + (Isolated ? "_Sandbox" : ""), out createdNew))
            {
                if (!createdNew)
                {
                    OpenAppWindow();
                    return;
                }

                if (!IsServerReady())
                {
                    if (!StartServer())
                    {
                        return;
                    }
                    if (!WaitForServer(15000))
                    {
                        StopServer();
                        MessageBox.Show(
                            "Khong the khoi dong may chu Ghim tai cong 3187.\nHay kiem tra xem co ung dung khac dang dung cong 3187 khong roi thu lai.",
                            "Ghim",
                            MessageBoxButtons.OK,
                            MessageBoxIcon.Error
                        );
                        return;
                    }
                }

                Icon appIcon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);

                var menu = new ContextMenuStrip();
                menu.Items.Add("Mo Ghim", null, (s, e) => OpenAppWindow());
                menu.Items.Add("Cai mo hinh AI (Qwen3.5 4B)...", null, (s, e) => LaunchModelInstaller());
                menu.Items.Add(new ToolStripSeparator());
                menu.Items.Add("Thoat Ghim", null, (s, e) => ExitApp());

                _trayIcon = new NotifyIcon
                {
                    Icon = appIcon ?? SystemIcons.Application,
                    Text = "Ghim - Tro ly tai lieu",
                    ContextMenuStrip = menu,
                    Visible = true
                };
                _trayIcon.DoubleClick += (s, e) => OpenAppWindow();
                _trayIcon.MouseClick += (s, e) =>
                {
                    if (e.Button == MouseButtons.Left) OpenAppWindow();
                };

                AppDomain.CurrentDomain.ProcessExit += (s, e) => Cleanup();
                Application.ApplicationExit += (s, e) => Cleanup();

                OpenAppWindow();
                Application.Run();
            }
        }

        private static bool StartServer()
        {
            string appDir = Path.Combine(_baseDir, "app");
            string serverScript = Path.Combine(appDir, "server.mjs");
            if (!File.Exists(serverScript))
            {
                appDir = _baseDir;
                serverScript = Path.Combine(_baseDir, "server.mjs");
            }
            if (!File.Exists(serverScript))
            {
                MessageBox.Show(
                    "Khong tim thay tep server.mjs trong thu muc ung dung.",
                    "Ghim",
                    MessageBoxButtons.OK,
                    MessageBoxIcon.Error
                );
                return false;
            }

            string bundledNode = Path.Combine(_baseDir, "runtime", "node.exe");
            string nodeExe = File.Exists(bundledNode) ? bundledNode : "node";

            try
            {
                var psi = new ProcessStartInfo
                {
                    FileName = nodeExe,
                    Arguments = "server.mjs",
                    WorkingDirectory = appDir,
                    UseShellExecute = false,
                    CreateNoWindow = true,
                    WindowStyle = ProcessWindowStyle.Hidden
                };
                _serverProcess = Process.Start(psi);
                return _serverProcess != null;
            }
            catch (Exception ex)
            {
                MessageBox.Show(
                    "Khong khoi dong duoc Node.js cho Ghim:\n" + ex.Message,
                    "Ghim",
                    MessageBoxButtons.OK,
                    MessageBoxIcon.Error
                );
                return false;
            }
        }

        private static bool IsServerReady() { return GetLaunchUrl() != null; }

        private static string GetLaunchUrl()
        {
            try
            {
                string node = Path.Combine(_baseDir, "runtime", "node.exe");
                using (var helper = Process.Start(new ProcessStartInfo {
                    FileName = File.Exists(node) ? node : "node",
                    WorkingDirectory = File.Exists(Path.Combine(_baseDir, "app", "desktop.mjs")) ? Path.Combine(_baseDir, "app") : _baseDir,
                    Arguments = "desktop.mjs", RedirectStandardOutput = true,
                    UseShellExecute = false, CreateNoWindow = true
                }))
                {
                    if (!helper.WaitForExit(4000)) { helper.Kill(); return null; }
                    string url = helper.StandardOutput.ReadToEnd().Trim();
                    if (helper.ExitCode == 0 && url.StartsWith(AppUrl + "/#launch=", StringComparison.Ordinal)) return url;
                }
            }
            catch (Exception) { }
            return null;
        }

        private static bool WaitForServer(int timeoutMs)
        {
            var sw = Stopwatch.StartNew();
            while (sw.ElapsedMilliseconds < timeoutMs)
            {
                if (_serverProcess != null && _serverProcess.HasExited)
                {
                    return false;
                }
                if (IsServerReady()) return true;
                Thread.Sleep(250);
            }
            return false;
        }

        private static void OpenAppWindow()
        {
            string launch = GetLaunchUrl();
            if (launch == null) { MessageBox.Show("Cannot verify Ghim on port 3187."); return; }
            string profileDir = Path.Combine(
                Environment.GetEnvironmentVariable("LOCALAPPDATA") ?? Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                Isolated ? "Ghim-Sandbox" : "DocViet",
                "app-window-private"
            );

            string[] browserCandidates =
            {
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), "Google", "Chrome", "Application", "chrome.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), "Google", "Chrome", "Application", "chrome.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), "Microsoft", "Edge", "Application", "msedge.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), "Microsoft", "Edge", "Application", "msedge.exe")
            };

            foreach (string browser in browserCandidates)
            {
                if (File.Exists(browser))
                {
                    try
                    {
                        Process.Start(new ProcessStartInfo
                        {
                            FileName = browser,
                            Arguments = string.Format("--app={0} --user-data-dir=\"{1}\" --window-size=1320,860 --proxy-server=http://ghim-blocked.invalid:80 --proxy-bypass-list=127.0.0.1 --host-resolver-rules=\"MAP * ~NOTFOUND, EXCLUDE 127.0.0.1\" --disable-quic --disable-component-update --no-default-browser-check --disable-background-networking --disable-sync --disable-extensions --no-first-run --disable-features=Translate,msEdgeFirstRunExperience", launch, profileDir),
                            UseShellExecute = false
                        });
                        return;
                    }
                    catch
                    {
                    }
                }
            }

            MessageBox.Show("Ghim requires Microsoft Edge or Google Chrome for its local window.");
        }

        private static void LaunchModelInstaller()
        {
            string helper = Path.Combine(_baseDir, "Cai-AI-Qwen.cmd");
            if (File.Exists(helper))
            {
                Process.Start(new ProcessStartInfo { FileName = helper, WorkingDirectory = _baseDir, UseShellExecute = true });
            }
            else
            {
                Process.Start(new ProcessStartInfo { FileName = "https://ollama.com/download/windows", UseShellExecute = true });
            }
        }

        private static void ExitApp()
        {
            Cleanup();
            Application.Exit();
        }

        private static void Cleanup()
        {
            try
            {
                if (_trayIcon != null)
                {
                    _trayIcon.Visible = false;
                    _trayIcon.Dispose();
                    _trayIcon = null;
                }
            }
            catch
            {
            }
            StopServer();
        }

        private static void StopServer()
        {
            try
            {
                if (_serverProcess != null && !_serverProcess.HasExited)
                {
                    // Kill the process tree so child llama-server.exe also exits cleanly
                    var killer = Process.Start(new ProcessStartInfo
                    {
                        FileName = "taskkill.exe",
                        Arguments = "/PID " + _serverProcess.Id + " /T /F",
                        UseShellExecute = false,
                        CreateNoWindow = true,
                        WindowStyle = ProcessWindowStyle.Hidden
                    });
                    if (killer != null) killer.WaitForExit(3000);
                }
            }
            catch
            {
            }
            finally
            {
                _serverProcess = null;
            }
        }
    }
}
