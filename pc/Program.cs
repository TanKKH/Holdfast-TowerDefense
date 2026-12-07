using System;
using System.Diagnostics;
using System.Reflection;
using System.Runtime.CompilerServices;
using System.Runtime.InteropServices;
using System.Text.RegularExpressions;
using System.Threading;
using System.Windows.Forms;

namespace Holdfast
{
    /* Holdfast for Windows, shipped as one exe rather than a readable HTML file. One window with Microsoft Edge's engine in it (WebView2,
       the same Chromium as the phone's Android System WebView, already on every Windows 10 and 11). build-exe.py builds it; Holdfast.exe is the only file:
       the WebView2 SDK's managed part loads from the exe's resources, its small native loader is written once to %LocalAppData%\Holdfast\bin, and the game
       (pack.cjs: shrunk, gzipped, AES) is opened in memory and never written to disk.
         Holdfast.exe                    the game; its save is in %LocalAppData%\Holdfast\Data
         Holdfast.exe --profile two      a second player on the same PC (its own save and camp id), for trying a camp with two windows */
    static class Program
    {
        [STAThread]
        static void Main(string[] args)
        {
            // nothing from outside may turn on the engine's debugging or point it at another engine (WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS and the rest)
            foreach (string k in new System.Collections.ArrayList(Environment.GetEnvironmentVariables().Keys))
                if (k.StartsWith("WEBVIEW2_", StringComparison.OrdinalIgnoreCase)) Environment.SetEnvironmentVariable(k, null);
            AppDomain.CurrentDomain.AssemblyResolve += (s, e) => new AssemblyName(e.Name).Name == "Microsoft.Web.WebView2.Core" ? Assembly.Load(Pack.Res("core")) : null;
            string profile = "";
            int i = Array.IndexOf(args, "--profile");
            if (i >= 0 && i + 1 < args.Length) profile = Regex.Replace(args[i + 1], "[^A-Za-z0-9_-]", "");
            using (var one = new Mutex(true, "Holdfast.PC." + profile, out bool first))
            {
                if (!first) { Front(); return; }   // already open: bring that window forward, two windows on one save would overwrite each other
                Application.EnableVisualStyles();
                Application.SetCompatibleTextRenderingDefault(false);
                Run(profile);
            }
        }

        // apart from Main so the WebView2 types are first touched after AssemblyResolve is in place
        [MethodImpl(MethodImplOptions.NoInlining)]
        static void Run(string profile) { Application.Run(new GameForm(profile)); }

        [DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr h);
        [DllImport("user32.dll")] static extern bool ShowWindow(IntPtr h, int cmd);
        [DllImport("user32.dll")] static extern bool IsIconic(IntPtr h);
        static void Front()
        {
            var me = Process.GetCurrentProcess();
            foreach (var p in Process.GetProcessesByName(me.ProcessName))
            {
                if (p.Id == me.Id || p.MainWindowHandle == IntPtr.Zero) continue;
                if (IsIconic(p.MainWindowHandle)) ShowWindow(p.MainWindowHandle, 9);   // SW_RESTORE
                SetForegroundWindow(p.MainWindowHandle);
                return;
            }
        }
    }
}
