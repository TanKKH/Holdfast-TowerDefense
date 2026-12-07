using System;
using System.IO;
using System.IO.Compression;
using System.Reflection;
using System.Security.Cryptography;

namespace Holdfast
{
    /* the exe's resources (build-exe.py): "game" is holdfast.bin from pack.cjs (a 16-byte IV, then the page gzipped and AES-256-CBC encrypted), "core" the
       WebView2 SDK's Microsoft.Web.WebView2.Core.dll, "loader" its native WebView2Loader.dll. Key(), Version and Debug are in Pack.g.cs, which build-exe.py
       writes for every build (the key is new each time) into build-exe/src, never into pc/. */
    static partial class Pack
    {
        internal static byte[] Res(string name)
        {
            using (var s = Assembly.GetExecutingAssembly().GetManifestResourceStream(name))
            using (var m = new MemoryStream())
            {
                s.CopyTo(m);
                return m.ToArray();
            }
        }

        /* the page itself, in memory */
        internal static byte[] Page()
        {
            byte[] all = Res("game"), iv = new byte[16];
            Buffer.BlockCopy(all, 0, iv, 0, 16);
            using (var aes = Aes.Create())
            {
                aes.Mode = CipherMode.CBC; aes.Padding = PaddingMode.PKCS7; aes.Key = Key(); aes.IV = iv;
                using (var dec = aes.CreateDecryptor())
                using (var cs = new CryptoStream(new MemoryStream(all, 16, all.Length - 16), dec, CryptoStreamMode.Read))
                using (var gz = new GZipStream(cs, CompressionMode.Decompress))
                using (var o = new MemoryStream(12 << 20))
                {
                    gz.CopyTo(o, 1 << 16);
                    return o.ToArray();
                }
            }
        }

        /* WebView2Loader.dll, written once per version of it to %LocalAppData%\Holdfast\bin\<its hash> (CoreWebView2Environment.SetLoaderDllFolderPath) */
        internal static string LoaderDir(string root)
        {
            byte[] dll = Res("loader");
            string h;
            using (var sha = SHA256.Create()) h = BitConverter.ToString(sha.ComputeHash(dll), 0, 6).Replace("-", "").ToLowerInvariant();
            string dir = Path.Combine(root, "bin", h), f = Path.Combine(dir, "WebView2Loader.dll");
            if (File.Exists(f) && new FileInfo(f).Length == dll.Length) return dir;
            Directory.CreateDirectory(dir);
            string tmp = f + "." + System.Diagnostics.Process.GetCurrentProcess().Id;
            File.WriteAllBytes(tmp, dll);
            try { File.Move(tmp, f); } catch (IOException) { try { File.Delete(tmp); } catch (IOException) { } }   // another window wrote it first
            return dir;
        }
    }
}
