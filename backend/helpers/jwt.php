<?php
// JWT helper untuk membuat dan memverifikasi token

class JWT
{
    private static string $algorithm = 'HS256';

    /**
     * Encode JWT token
     * Payload: {'id': user_id, 'email': email, 'peran': role, 'iat': created_at, 'exp': expired_at}
     */
    public static function encode(array $payload, string $secret, int $expiresIn = 3600): string
    {
        // Header
        $header = ['alg' => self::$algorithm, 'typ' => 'JWT'];
        $headerEncoded = self::base64UrlEncode(json_encode($header, JSON_UNESCAPED_UNICODE));

        // Payload
        $payload['iat'] = time();
        $payload['exp'] = time() + $expiresIn;
        $payloadEncoded = self::base64UrlEncode(json_encode($payload, JSON_UNESCAPED_UNICODE));

        // Signature
        $signatureInput = "$headerEncoded.$payloadEncoded";
        $signature = hash_hmac('sha256', $signatureInput, $secret, true);
        $signatureEncoded = self::base64UrlEncode($signature);

        return "$headerEncoded.$payloadEncoded.$signatureEncoded";
    }

    /**
     * Decode JWT token
     * Returns payload jika valid, null jika invalid/expired
     */
    public static function decode(string $token, string $secret): ?array
    {
        $parts = explode('.', $token);
        if (count($parts) !== 3) {
            return null;
        }

        [$headerEncoded, $payloadEncoded, $signatureEncoded] = $parts;

        // Verifikasi signature
        $signatureInput = "$headerEncoded.$payloadEncoded";
        $signature = hash_hmac('sha256', $signatureInput, $secret, true);
        $signatureExpected = self::base64UrlEncode($signature);

        if (!hash_equals($signatureEncoded, $signatureExpected)) {
            return null;
        }

        // Decode payload
        $payload = json_decode(self::base64UrlDecode($payloadEncoded), true);
        if (!is_array($payload)) {
            return null;
        }

        // Cek expiration
        if (($payload['exp'] ?? 0) < time()) {
            return null;
        }

        return $payload;
    }

    private static function base64UrlEncode(string $data): string
    {
        return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
    }

    private static function base64UrlDecode(string $data): string
    {
        $padding = 4 - (strlen($data) % 4);
        if ($padding < 4) {
            $data .= str_repeat('=', $padding);
        }
        return base64_decode(strtr($data, '-_', '+/'));
    }
}
