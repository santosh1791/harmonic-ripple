$port=8080
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$port/")
$listener.Start()
while ($listener.IsListening) {
    try {
        $context = $listener.GetContext()
        $path = $context.Request.Url.LocalPath.TrimStart('/')
        if ($path -eq '') { $path = 'index.html' }
        $file = Join-Path 'C:\Users\Santosh\.gemini\antigravity\scratch\harmonic-ripple' $path
        
        $context.Response.Headers.Add("Access-Control-Allow-Origin", "*")

        if (Test-Path $file -PathType Leaf) {
            $bytes = [System.IO.File]::ReadAllBytes($file)
            if ($file.EndsWith('.html')) { $context.Response.ContentType = 'text/html' }
            elseif ($file.EndsWith('.js')) { $context.Response.ContentType = 'application/javascript' }
            elseif ($file.EndsWith('.css')) { $context.Response.ContentType = 'text/css' }
            $context.Response.ContentLength64 = $bytes.Length
            $context.Response.OutputStream.Write($bytes, 0, $bytes.Length)
        } else {
            $context.Response.StatusCode = 404
        }
        $context.Response.Close()
    } catch {}
}
