<?php
/** wp eval-file: role and upload-pipeline checks using temporary files; no media created. */
$checks = 0;
$expect = static function ($ok, $message) use (&$checks) { if (!$ok) throw new RuntimeException($message); $checks++; };
$original_user = $GLOBALS['current_user'];
$temp = tempnam(sys_get_temp_dir(), 'blanco-svg-');
$as_role = static function ($role) {
    $user = new WP_User();
    $user->ID = 99999999;
    $user->roles = [$role];
    $user->allcaps = get_role($role)->capabilities;
    $GLOBALS['current_user'] = $user;
};
$valid = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M0 0h20v20H0z" fill="#000"/></svg>';
try {
    foreach (['administrator', 'editor', 'author'] as $role) {
        $as_role($role);
        $expect((get_allowed_mime_types()['svg'] ?? '') === 'image/svg+xml', 'SVG MIME missing for ' . $role);
        foreach (['wp_handle_upload_prefilter', 'wp_handle_sideload_prefilter'] as $hook) {
            file_put_contents($temp, $valid);
            $file = apply_filters($hook, ['name'=>'logo.SVG', 'tmp_name'=>$temp, 'type'=>'text/xml', 'size'=>strlen($valid), 'error'=>0]);
            $expect(!$file['error'], 'SVG rejected for ' . $role);
            $type = wp_check_filetype_and_ext($temp, 'logo.SVG');
            $expect($type['ext'] === 'svg' && $type['type'] === 'image/svg+xml', 'WordPress rejected valid SVG MIME.');
        }
    }
    $as_role('editor');
    foreach ([
        '<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"><script>alert(1)</script><path d="M0 0h1"/></svg>',
        '<svg xmlns="http://www.w3.org/2000/svg"><a href="javascript:alert(1)"><path d="M0 0h1"/></a><image href="https://example.invalid/tracker.png"/></svg>',
    ] as $dirty) {
        file_put_contents($temp, $dirty);
        $file = apply_filters('wp_handle_upload_prefilter', ['name'=>'logo.svg', 'tmp_name'=>$temp, 'error'=>0]);
        $clean = file_get_contents($temp);
        $expect(!$file['error'], 'Sanitizable SVG rejected.');
        foreach (['<script', 'onload=', 'javascript:', 'https://example.invalid'] as $unsafe) {
            $expect(!str_contains($clean, $unsafe), 'Unsafe SVG content retained: ' . $unsafe);
        }
    }
    foreach (['<svg', '<html><body>Not SVG</body></html>', '<?php echo 1; ?>', '<svg xmlns="http://www.w3.org/2000/svg">&undefined;</svg>'] as $invalid) {
        file_put_contents($temp, $invalid);
        $file = apply_filters('wp_handle_upload_prefilter', ['name'=>'fake.svg', 'tmp_name'=>$temp, 'error'=>0]);
        $expect(!empty($file['error']), 'Invalid SVG accepted.');
        $expect(!wp_check_filetype_and_ext($temp, 'fake.svg')['type'], 'Invalid file trusted as image.');
    }
    foreach (['contributor', 'subscriber'] as $role) {
        $as_role($role);
        $expect(!isset(get_allowed_mime_types()['svg']), 'SVG enabled for ' . $role);
        file_put_contents($temp, $valid);
        $file = apply_filters('wp_handle_upload_prefilter', ['name'=>'logo.svg', 'tmp_name'=>$temp, 'error'=>0]);
        $expect(!empty($file['error']), 'SVG upload allowed for ' . $role);
    }
    $plain = ['name'=>'photo.jpg', 'tmp_name'=>$temp, 'error'=>0];
    $expect(apply_filters('wp_handle_upload_prefilter', $plain) === $plain, 'Other image uploads changed.');
    echo "SVG uploads: $checks checks passed; no users or media created.\n";
} finally {
    unlink($temp);
    $GLOBALS['current_user'] = $original_user;
}
