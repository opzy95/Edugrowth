<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;

/**
 * DocumentValidator Service
 * Validates document files for upload
 */
class DocumentValidator
{
    protected $maxFileSize = 10240; // 10MB in KB
    protected $minFileSize = 50; // 50KB
    protected $allowedMimes = ['pdf', 'jpg', 'png', 'jpeg'];
    protected $errors = [];

    /**
     * Validate uploaded file
     * 
     * @param UploadedFile $file
     * @return bool
     */
    public function validate(UploadedFile $file): bool
    {
        $this->errors = [];

        $this->validateFileExists($file)
            && $this->validateFileSize($file)
            && $this->validateMimeType($file)
            && $this->validateFileHeader($file);

        return count($this->errors) === 0;
    }

    /**
     * Get validation errors
     * 
     * @return array
     */
    public function getErrors(): array
    {
        return $this->errors;
    }

    /**
     * Get first error message
     * 
     * @return string|null
     */
    public function getFirstError(): ?string
    {
        return $this->errors[0] ?? null;
    }

    /**
     * Validate file exists
     * 
     * @param UploadedFile $file
     * @return bool
     */
    protected function validateFileExists(UploadedFile $file): bool
    {
        if (!$file || !$file->isValid()) {
            $this->errors[] = 'File upload failed or file is invalid';
            return false;
        }
        return true;
    }

    /**
     * Validate file size
     * 
     * @param UploadedFile $file
     * @return bool
     */
    protected function validateFileSize(UploadedFile $file): bool
    {
        $fileSizeKB = $file->getSize() / 1024;

        if ($fileSizeKB < $this->minFileSize) {
            $this->errors[] = sprintf(
                'File is too small. Minimum size is %d KB.',
                $this->minFileSize
            );
            return false;
        }

        if ($fileSizeKB > $this->maxFileSize) {
            $this->errors[] = sprintf(
                'File is too large. Maximum size is %d MB.',
                $this->maxFileSize / 1024
            );
            return false;
        }

        return true;
    }

    /**
     * Validate MIME type
     * 
     * @param UploadedFile $file
     * @return bool
     */
    protected function validateMimeType(UploadedFile $file): bool
    {
        $mimeType = $file->getMimeType();
        $extension = strtolower($file->getClientOriginalExtension());

        // Validate extension
        if (!in_array($extension, $this->allowedMimes)) {
            $this->errors[] = sprintf(
                'File format not allowed. Allowed formats: %s',
                implode(', ', array_map('strtoupper', $this->allowedMimes))
            );
            return false;
        }

        // Validate MIME type matches extension
        $validMimes = [
            'pdf' => ['application/pdf'],
            'jpg' => ['image/jpeg'],
            'jpeg' => ['image/jpeg'],
            'png' => ['image/png'],
        ];

        if (isset($validMimes[$extension]) && !in_array($mimeType, $validMimes[$extension])) {
            $this->errors[] = 'File MIME type does not match extension';
            return false;
        }

        return true;
    }

    /**
     * Validate file header (magic bytes)
     * 
     * @param UploadedFile $file
     * @return bool
     */
    protected function validateFileHeader(UploadedFile $file): bool
    {
        $path = $file->getPathname();
        $extension = strtolower($file->getClientOriginalExtension());

        // Read first few bytes to check magic numbers
        $handle = fopen($path, 'rb');
        if (!$handle) {
            $this->errors[] = 'Unable to read file for validation';
            return false;
        }

        $header = fread($handle, 8);
        fclose($handle);

        $validHeaders = [
            'pdf' => [0x25, 0x50, 0x44, 0x46], // %PDF
            'jpg' => [0xFF, 0xD8, 0xFF],        // FFD8FF
            'png' => [0x89, 0x50, 0x4E, 0x47], // 89504E47
        ];

        if (isset($validHeaders[$extension])) {
            $headerBytes = array_values(unpack('C*', $header));
            $expectedBytes = $validHeaders[$extension];

            $headerMatch = true;
            foreach ($expectedBytes as $i => $byte) {
                if (!isset($headerBytes[$i]) || $headerBytes[$i] !== $byte) {
                    $headerMatch = false;
                    break;
                }
            }

            if (!$headerMatch) {
                $this->errors[] = 'File header validation failed. File may be corrupted.';
                return false;
            }
        }

        return true;
    }
}
