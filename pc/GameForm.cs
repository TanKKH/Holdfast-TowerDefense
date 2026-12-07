using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Linq;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;

namespace Holdfast
{
    /* The window. The page is served from memory at https://holdfast.invalid/holdfast.html (a name that can never be a real site, so nothing leaves the PC
       for it); its save is that address's localStorage in %LocalAppData%\Holdfast\Data. Web links open in the PC's own browser.
       Locked like a game, not a browser: no developer tools (F12), no right-click menu, no browser keys (reload, print, find, view source, zoom), no files
       dropped in. A --debug build (build-exe.py --debug, Holdfast-debug.exe) has all of that back and DevTools on port 9229, for testing.
       The page (05-ui.js) sees a browser, not the phone app: its own Full screen button and Settings row work, and they make this window full screen
       (ContainsFullScreenElementChanged); F11 and Alt+Enter press that same button. As in the phone app, the music starts at once and falls silent while the
       window is minimised. The window remembers its place and size (window.txt). */
    sealed class GameForm : Form
    {
        const string Origin = "https://holdfast.invalid", Start = Origin + "/holdfast.html";
        static readonly Color Night = Color.FromArgb(13, 15, 30);   // the game's night blue
        readonly string root, data, place;
        CoreWebView2Environment env;
        CoreWebView2Controller ctl;
        CoreWebView2 web;
        byte[] page;
        bool full;
        FormWindowState preState, lastState = FormWindowState.Normal;   // lastState: as it was before a minimise, which is what to open in next time
        Rectangle preBounds;

        public GameForm(string profile)
        {
            root = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Holdfast");
            string tag = profile.Length > 0 ? "-" + profile : "";
            data = Path.Combine(root, "Data" + tag);
            place = Path.Combine(root, "window" + tag + ".txt");
            Text = profile.Length > 0 ? "Holdfast (" + profile + ")" : "Holdfast";
            BackColor = Night;
            try { Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath); } catch (Exception) { }
            MinimumSize = new Size(640, 400);
            Restore();
            Load += async (s, e) =>
            {
                try { await Open(); }
                catch (Exception ex) { MessageBox.Show(this, "Holdfast could not start.\n\n" + ex.Message, "Holdfast", MessageBoxButtons.OK, MessageBoxIcon.Error); Close(); }
            };
            Resize += (s, e) => { if (WindowState != FormWindowState.Minimized) lastState = WindowState; Fit(); };
            Move += (s, e) => { if (ctl != null) ctl.NotifyParentWindowPositionChanged(); };
            FormClosing += (s, e) => Remember();
        }

        async System.Threading.Tasks.Task Open()
        {
            CoreWebView2Environment.SetLoaderDllFolderPath(Pack.LoaderDir(root));
            string engine = null;
            try { engine = CoreWebView2Environment.GetAvailableBrowserVersionString(); } catch (WebView2RuntimeNotFoundException) { }
            if (engine == null)
            {
                if (MessageBox.Show(this, "Holdfast needs the Microsoft Edge WebView2 Runtime, which is part of Windows 11 and most Windows 10 PCs but is missing here.\n\nOpen the download page?",
                        "Holdfast", MessageBoxButtons.YesNo, MessageBoxIcon.Information) == DialogResult.Yes)
                    Outside("https://developer.microsoft.com/microsoft-edge/webview2/");
                Close();
                return;
            }
            // sound may start without a click (as in the phone app); a laptop with two graphics chips draws on the faster one
            // (a --debug build also draws while other windows cover it, so a test can take screenshots behind the editor)
            string flags = "--autoplay-policy=no-user-gesture-required --force_high_performance_gpu" +
                (Pack.Debug ? " --remote-debugging-port=9229 --disable-features=CalculateNativeWinOcclusion" : "");
            env = await CoreWebView2Environment.CreateAsync(null, data, new CoreWebView2EnvironmentOptions { AdditionalBrowserArguments = flags });
            ctl = await env.CreateCoreWebView2ControllerAsync(Handle);
            ctl.DefaultBackgroundColor = Night;
            ctl.AllowExternalDrop = false;
            web = ctl.CoreWebView2;
            var st = web.Settings;
            st.AreDevToolsEnabled = Pack.Debug;
            st.AreDefaultContextMenusEnabled = Pack.Debug;
            st.AreBrowserAcceleratorKeysEnabled = Pack.Debug;
            st.IsStatusBarEnabled = false;
            st.IsZoomControlEnabled = false;
            st.IsPinchZoomEnabled = false;
            st.IsSwipeNavigationEnabled = false;
            st.IsGeneralAutofillEnabled = false;
            st.IsPasswordAutosaveEnabled = false;
            st.AreHostObjectsAllowed = false;
            st.IsReputationCheckingRequired = false;   // no SmartScreen look-ups of the game's own address
            st.UserAgent = st.UserAgent + " HoldfastPC/" + Pack.Version;
            web.AddWebResourceRequestedFilter(Origin + "/*", CoreWebView2WebResourceContext.All);
            web.WebResourceRequested += Serve;
            web.NavigationStarting += (s, e) => { if (!e.Uri.StartsWith(Origin + "/", StringComparison.Ordinal)) { e.Cancel = true; Outside(e.Uri); } };
            web.NewWindowRequested += (s, e) => { e.Handled = true; Outside(e.Uri); };
            web.ContainsFullScreenElementChanged += (s, e) => FullScreen(web.ContainsFullScreenElement);
            web.WebMessageReceived += (s, e) =>
            {
                string m = null;
                try { m = e.TryGetWebMessageAsString(); } catch (ArgumentException) { }
                if (m != null && m.StartsWith("open:", StringComparison.Ordinal)) Outside(m.Substring(5));
            };
            web.ProcessFailed += (s, e) =>
            {
                if (e.ProcessFailedKind == CoreWebView2ProcessFailedKind.RenderProcessExited || e.ProcessFailedKind == CoreWebView2ProcessFailedKind.RenderProcessUnresponsive) web.Reload();
                else if (e.ProcessFailedKind == CoreWebView2ProcessFailedKind.BrowserProcessExited) { MessageBox.Show(this, "The game's engine stopped. Open Holdfast again.", "Holdfast"); Close(); }
            };
            await web.AddScriptToExecuteOnDocumentCreatedAsync(Glue.Replace("@VER@", Pack.Version));
            Fit();
            web.Navigate(Start);
            ctl.MoveFocus(CoreWebView2MoveFocusReason.Programmatic);
        }

        /* the page and nothing else: holdfast.html from memory, a 404 for anything else at the address (the browser's favicon and the like) */
        void Serve(object sender, CoreWebView2WebResourceRequestedEventArgs e)
        {
            string path = new Uri(e.Request.Uri).AbsolutePath;
            if (path == "/" || path == "/holdfast.html")
            {
                if (page == null) page = Pack.Page();
                e.Response = env.CreateWebResourceResponse(new MemoryStream(page, false), 200, "OK", "Content-Type: text/html; charset=utf-8\r\nCache-Control: no-store");
            }
            else e.Response = env.CreateWebResourceResponse(null, 404, "Not Found", "");
        }

        /* what the page has of the phone app's bridge (window.HFApp, MainActivity.Bridge): the version for Credits, and web links to the PC's browser.
           Then the keys for full screen, and the music from the first screen (the same as IN_APP in 05-ui.js) */
        const string Glue = @"(function(){if(location.origin!=='https://holdfast.invalid')return;
var post=function(m){try{chrome.webview.postMessage(m)}catch(e){}};
window.HFApp={open:function(u){post('open:'+u)},version:function(){return '@VER@'},ready:function(){}};
addEventListener('keydown',function(ev){if(ev.key==='F11'||ev.key==='Enter'&&ev.altKey){ev.preventDefault();ev.stopImmediatePropagation();if(!ev.repeat&&typeof fullscreen==='function')fullscreen()}},true);
var t=setInterval(function(){if(typeof SFX==='undefined'||!SFX.unlock)return;clearInterval(t);SFX.unlock();
  document.addEventListener('visibilitychange',function(){var a=SFX.ac;if(!a)return;if(document.hidden){if(a.state==='running')a.suspend()}else SFX.unlock()});
  var iv=setInterval(function(){var a=SFX.ac;if(a&&a.state==='running'){clearInterval(iv);return}if(!document.hidden)SFX.unlock()},400)},100)})();";

        void Fit()
        {
            if (ctl == null) return;
            bool shown = WindowState != FormWindowState.Minimized;
            if (shown) ctl.Bounds = ClientRectangle;
            ctl.IsVisible = shown;   // minimised, the page is hidden: the battle pauses and the sound stops, as on the phone
        }

        /* full screen: no border, the whole monitor; back to the window as it was */
        void FullScreen(bool on)
        {
            if (on == full) return;
            full = on;
            if (on)
            {
                preState = lastState;
                if (WindowState != FormWindowState.Normal) WindowState = FormWindowState.Normal;
                preBounds = Bounds;
                FormBorderStyle = FormBorderStyle.None;
                Bounds = Screen.FromControl(this).Bounds;
            }
            else
            {
                FormBorderStyle = FormBorderStyle.Sizable;
                Bounds = preBounds;
                WindowState = preState;
            }
            Fit();
        }

        /* window.txt: x y width height maximised; at first, maximised on the main screen */
        void Restore()
        {
            StartPosition = FormStartPosition.Manual;
            var wa = Screen.PrimaryScreen.WorkingArea;
            Bounds = new Rectangle(wa.X + wa.Width / 10, wa.Y + wa.Height / 10, wa.Width * 8 / 10, wa.Height * 8 / 10);
            bool max = true;
            try
            {
                int[] v = File.ReadAllText(place).Split(' ').Select(int.Parse).ToArray();
                var r = new Rectangle(v[0], v[1], v[2], v[3]);
                if (r.Width >= 320 && r.Height >= 200 && Screen.AllScreens.Any(sc => sc.WorkingArea.IntersectsWith(r))) { Bounds = r; max = v[4] == 1; }
            }
            catch (Exception) { }
            if (max) WindowState = lastState = FormWindowState.Maximized;
        }

        void Remember()
        {
            try
            {
                Rectangle r = full ? preBounds : WindowState == FormWindowState.Normal ? Bounds : RestoreBounds;
                bool max = (full ? preState : lastState) == FormWindowState.Maximized;
                Directory.CreateDirectory(root);
                File.WriteAllText(place, r.X + " " + r.Y + " " + r.Width + " " + r.Height + " " + (max ? 1 : 0));
            }
            catch (Exception) { }
        }

        static void Outside(string url)
        {
            if (url == null || !(url.StartsWith("https://", StringComparison.OrdinalIgnoreCase) || url.StartsWith("http://", StringComparison.OrdinalIgnoreCase))) return;
            try { Process.Start(new ProcessStartInfo(url) { UseShellExecute = true }); } catch (Exception) { }
        }

        protected override void Dispose(bool disposing)
        {
            if (disposing && ctl != null) { ctl.Close(); ctl = null; }
            base.Dispose(disposing);
        }
    }
}
