<?php
/** Ratios live in config, while editors manage focus and crop content per image. */
final class BlancoImageRatios {
    public static function definitions(bool $legacy = true): array { return Blanco\Theme::config()['image_ratios']; }
    public static function normalize($ratio): string { return $ratio === 'natural' ? 'natural' : (isset(self::definitions()[(string)$ratio]) ? (string)$ratio : '4x3'); }
}
