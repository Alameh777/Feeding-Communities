<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: sans-serif; background: #f9fafb; margin: 0; padding: 0; }
    .wrap { max-width: 520px; margin: 40px auto; background: white; border-radius: 16px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,.07); }
    .header { background: linear-gradient(135deg, #16a34a, #059669); padding: 32px 32px 24px; }
    .header h1 { color: white; margin: 0; font-size: 20px; }
    .header p  { color: #bbf7d0; margin: 4px 0 0; font-size: 13px; }
    .body { padding: 28px 32px; }
    .body h2 { font-size: 18px; color: #111827; margin: 0 0 10px; }
    .body p  { font-size: 14px; color: #6b7280; line-height: 1.6; margin: 0 0 20px; }
    .btn { display: inline-block; background: #16a34a; color: white; text-decoration: none; padding: 12px 24px; border-radius: 10px; font-size: 14px; font-weight: 600; }
    .footer { padding: 16px 32px; background: #f3f4f6; font-size: 11px; color: #9ca3af; text-align: center; }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="header">
      <h1>🌱 Feeding Communities</h1>
      <p>Reducing food waste, empowering families</p>
    </div>
    <div class="body">
      <h2>{{ $title }}</h2>
      <p>{{ $body }}</p>
      <a href="{{ config('app.url') }}" class="btn">Open App →</a>
    </div>
    <div class="footer">
      You received this because you have an account on Feeding Communities.<br>
      © {{ date('Y') }} Feeding Communities
    </div>
  </div>
</body>
</html>
