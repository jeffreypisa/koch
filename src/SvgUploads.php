<?php

/** Allow sanitized SVG media for users who can upload media. */
class BlancoSvgUploads {
    public function __construct() {
        add_filter('upload_mimes', [$this, 'mime_types']);
        add_filter('wp_handle_upload_prefilter', [$this, 'prepare_upload']);
        add_filter('wp_handle_sideload_prefilter', [$this, 'prepare_upload']);
        add_filter('wp_check_filetype_and_ext', [$this, 'file_type'], 10, 5);
        add_filter('wp_generate_attachment_metadata',static function($metadata,$id){
            if(get_post_mime_type($id)!=='image/svg+xml')return $metadata;
            return array_merge(is_array($metadata)?$metadata:[],self::dimensions(get_attached_file($id)));
        },10,2);
    }

    /** Read intrinsic SVG geometry without expanding entities or external resources. */
    public static function dimensions(string $path): array {
        if(!$path||!is_file($path))return [];
        $previous=libxml_use_internal_errors(true);
        try{
            $doc=new DOMDocument();
            if(!$doc->load($path,LIBXML_NONET))return [];
            $root=$doc->documentElement;
            if(!$root||$root->localName!=='svg'||$root->namespaceURI!=='http://www.w3.org/2000/svg')return [];
            $number=static fn($v)=>preg_match('/^([0-9]+(?:\.[0-9]+)?)(?:px)?$/D',trim($v),$m)?(float)$m[1]:0;
            $width=$number($root->getAttribute('width'));$height=$number($root->getAttribute('height'));
            if(!$width||!$height){$box=preg_split('/[\s,]+/',trim($root->getAttribute('viewBox')));if(count($box)===4&&is_numeric($box[2])&&is_numeric($box[3])){ $width=(float)$box[2];$height=(float)$box[3]; }}
            return $width>0&&$height>0?['width'=>(int)ceil($width),'height'=>(int)ceil($height)]:[];
        }finally{libxml_clear_errors();libxml_use_internal_errors($previous);}
    }

    private static function allowed(): bool {
        return current_user_can('upload_files');
    }

    public function mime_types(array $mimes): array {
        if (self::allowed()) { $mimes['svg'] = 'image/svg+xml'; }
        return $mimes;
    }

    private static function sanitize(string $path) {
        $source = file_get_contents($path);
        if ($source === false || $source === '') { return false; }
        $previous = libxml_use_internal_errors(true);
        try {
            $sanitizer = new \enshrined\svgSanitize\Sanitizer();
            $sanitizer->removeRemoteReferences(true);
            $clean = $sanitizer->sanitize($source);
            if (!$clean) { return false; }
            $document = new DOMDocument();
            if (!$document->loadXML($clean, LIBXML_NONET)) { return false; }
            $root = $document->documentElement;
            return $root && $root->localName === 'svg' && $root->namespaceURI === 'http://www.w3.org/2000/svg' ? $clean : false;
        } catch (\Throwable $exception) {
            return false;
        } finally {
            libxml_clear_errors();
            libxml_use_internal_errors($previous);
        }
    }

    public function prepare_upload(array $file): array {
        if (strtolower(pathinfo($file['name'], PATHINFO_EXTENSION)) !== 'svg' || !empty($file['error'])) { return $file; }
        if (!self::allowed()) {
            $file['error'] = 'Je hebt geen rechten om mediabestanden te uploaden.';
            return $file;
        }
        $clean = self::sanitize($file['tmp_name']);
        if ($clean === false || file_put_contents($file['tmp_name'], $clean) === false) {
            $file['error'] = 'Dit SVG-bestand kon niet veilig worden verwerkt. Exporteer het opnieuw als SVG en probeer het nogmaals.';
            return $file;
        }
        $file['type'] = 'image/svg+xml';
        $file['size'] = strlen($clean);
        return $file;
    }

    public function file_type(array $data, string $file, string $filename, $mimes, $real_mime): array {
        if (strtolower(pathinfo($filename, PATHINFO_EXTENSION)) !== 'svg') { return $data; }
        // Never allow an extension alone to turn an arbitrary file into a trusted image.
        if (!self::allowed() || self::sanitize($file) === false) {
            return ['ext'=>false, 'type'=>false, 'proper_filename'=>false];
        }
        $allowed_type = wp_check_filetype($filename, $mimes);
        if ($allowed_type['type'] === 'image/svg+xml') {
            return ['ext'=>'svg', 'type'=>'image/svg+xml', 'proper_filename'=>false];
        }
        return $data;
    }
}
