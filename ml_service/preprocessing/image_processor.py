import cv2
import numpy as np
import os
from PIL import Image
import logging
from typing import Tuple, Optional

logger = logging.getLogger(__name__)

class ImageProcessor:
    def __init__(self):
        self.target_size = (224, 224)  # Standard size for CNN models

    def preprocess(self, image_path: str, specialty: str = "radiology") -> np.ndarray:
        """
        Preprocess medical image based on specialty
        """
        try:
            # Load image
            if image_path.lower().endswith('.dcm'):
                # Handle DICOM files (simplified - would need pydicom in production)
                logger.warning("DICOM support not fully implemented")
                return self._preprocess_standard_image(image_path)

            # Load standard image formats
            image = cv2.imread(image_path)
            if image is None:
                raise ValueError(f"Could not load image: {image_path}")

            # Apply specialty-specific preprocessing
            if specialty == "radiology":
                processed = self._preprocess_radiology(image)
            elif specialty == "pathology":
                processed = self._preprocess_pathology(image)
            elif specialty == "cardiology":
                processed = self._preprocess_cardiology(image)
            else:
                processed = self._preprocess_standard_image(image_path)

            return processed

        except Exception as e:
            logger.error(f"Error preprocessing image: {e}")
            raise

    def _preprocess_radiology(self, image: np.ndarray) -> np.ndarray:
        """
        Preprocess radiology images (X-ray, CT, MRI)
        """
        # Convert to grayscale if needed
        if len(image.shape) == 3:
            gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        else:
            gray = image

        # Apply CLAHE (Contrast Limited Adaptive Histogram Equalization)
        clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
        enhanced = clahe.apply(gray)

        # Denoise
        denoised = cv2.fastNlMeansDenoising(enhanced)

        # Resize
        resized = cv2.resize(denoised, self.target_size)

        # Normalize to [0, 1]
        normalized = resized.astype(np.float32) / 255.0

        # Convert to 3-channel for CNN input
        rgb = cv2.cvtColor(resized, cv2.COLOR_GRAY2RGB)
        rgb_normalized = rgb.astype(np.float32) / 255.0

        return rgb_normalized

    def _preprocess_pathology(self, image: np.ndarray) -> np.ndarray:
        """
        Preprocess pathology images (histology slides)
        """
        # Pathology images often need different preprocessing
        # Apply color normalization
        normalized = self._color_normalize(image)

        # Enhance contrast
        lab = cv2.cvtColor(normalized, cv2.COLOR_BGR2LAB)
        l, a, b = cv2.split(lab)
        clahe = cv2.createCLAHE(clipLimit=3.0, tileGridSize=(8, 8))
        l_enhanced = clahe.apply(l)
        enhanced = cv2.merge([l_enhanced, a, b])
        enhanced = cv2.cvtColor(enhanced, cv2.COLOR_LAB2BGR)

        # Resize
        resized = cv2.resize(enhanced, self.target_size)

        # Normalize
        normalized_final = resized.astype(np.float32) / 255.0

        return normalized_final

    def _preprocess_cardiology(self, image: np.ndarray) -> np.ndarray:
        """
        Preprocess cardiology images (echocardiograms, angiograms)
        """
        # Convert to grayscale
        if len(image.shape) == 3:
            gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
        else:
            gray = image

        # Enhance edges for better feature detection
        edges = cv2.Canny(gray, 50, 150)
        enhanced = cv2.addWeighted(gray, 0.8, edges, 0.2, 0)

        # Resize
        resized = cv2.resize(enhanced, self.target_size)

        # Convert to 3-channel
        rgb = cv2.cvtColor(resized, cv2.COLOR_GRAY2RGB)
        normalized = rgb.astype(np.float32) / 255.0

        return normalized

    def _preprocess_standard_image(self, image_path: str) -> np.ndarray:
        """
        Standard image preprocessing for general use
        """
        image = cv2.imread(image_path)
        if image is None:
            raise ValueError(f"Could not load image: {image_path}")

        # Resize
        resized = cv2.resize(image, self.target_size)

        # Normalize
        normalized = resized.astype(np.float32) / 255.0

        return normalized

    def _color_normalize(self, image: np.ndarray) -> np.ndarray:
        """
        Apply color normalization for pathology images
        """
        # Simple color normalization using histogram matching
        # In production, would use more sophisticated methods like Reinhard normalization
        lab = cv2.cvtColor(image, cv2.COLOR_BGR2LAB)

        # Normalize each channel
        for i in range(3):
            channel = lab[:, :, i]
            channel = cv2.normalize(channel, None, 0, 255, cv2.NORM_MINMAX)
            lab[:, :, i] = channel

        normalized = cv2.cvtColor(lab, cv2.COLOR_LAB2BGR)
        return normalized

    def extract_roi(self, image: np.ndarray, bbox: Tuple[int, int, int, int]) -> np.ndarray:
        """
        Extract region of interest from image
        """
        x, y, w, h = bbox
        roi = image[y:y+h, x:x+w]
        return roi

    def augment_image(self, image: np.ndarray) -> list:
        """
        Generate augmented versions of the image for training
        """
        augmented = []

        # Original
        augmented.append(image)

        # Flip horizontal
        augmented.append(cv2.flip(image, 1))

        # Rotate
        rows, cols = image.shape[:2]
        for angle in [5, -5, 10, -10]:
            M = cv2.getRotationMatrix2D((cols/2, rows/2), angle, 1)
            rotated = cv2.warpAffine(image, M, (cols, rows))
            augmented.append(rotated)

        # Brightness adjustment
        for alpha in [0.8, 1.2]:
            adjusted = cv2.convertScaleAbs(image, alpha=alpha, beta=0)
            augmented.append(adjusted)

        return augmented