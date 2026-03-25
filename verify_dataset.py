#!/usr/bin/env python3
"""Verify that generated Cistercian numerals match their labels"""
import numpy as np
import matplotlib.pyplot as plt
from generate_dataset import draw_cistercian_number, load_data

# Load the dataset
(train_images, train_labels), (test_images, test_labels) = load_data('./data/cistercian_mnist.npz')

print(f"Dataset loaded: {len(train_images)} train, {len(test_images)} test")
print(f"Label range: {train_labels.min()} to {train_labels.max()}")

# Test specific numbers to verify correctness
test_numbers = [
    0,      # All zeros - just vertical line
    1,      # Just ones position
    10,     # Just tens position
    100,    # Just hundreds position
    1000,   # Just thousands position
    1234,   # All different digits
    5555,   # All same digit
    9999,   # Maximum value
]

# Find these numbers in the dataset and display them
fig, axes = plt.subplots(2, 4, figsize=(12, 6))
axes = axes.flatten()

for idx, target_number in enumerate(test_numbers):
    # Find this number in the dataset
    train_indices = np.where(train_labels == target_number)[0]
    test_indices = np.where(test_labels == target_number)[0]

    if len(train_indices) > 0:
        image = train_images[train_indices[0]]
        source = "train"
    elif len(test_indices) > 0:
        image = test_images[test_indices[0]]
        source = "test"
    else:
        # Generate it fresh if not in dataset
        image = draw_cistercian_number(target_number)
        source = "generated"

    axes[idx].imshow(image, cmap='binary')
    axes[idx].set_title(f"{target_number} ({source})")
    axes[idx].axis('off')

plt.tight_layout()
plt.savefig('cistercian_verification.png', dpi=150, bbox_inches='tight')
print("\n✓ Saved verification image to: cistercian_verification.png")

# Now generate fresh images and compare with dataset
print("\n" + "="*60)
print("VERIFYING CORRECTNESS: Comparing dataset vs fresh generation")
print("="*60)

errors = []
sample_size = min(100, len(train_labels))  # Check first 100 samples

for i in range(sample_size):
    label = train_labels[i]
    dataset_image = train_images[i]

    # Generate fresh image (will have different noise)
    fresh_image = draw_cistercian_number(int(label))

    # Compare structure (not exact pixels due to noise, but general pattern)
    # Count non-white pixels in each quadrant
    def count_quadrant_pixels(img, quadrant):
        h, w = img.shape
        if quadrant == "ones":  # right top
            region = img[:h//2, w//2:]
        elif quadrant == "tens":  # left top
            region = img[:h//2, :w//2]
        elif quadrant == "hundreds":  # right bottom
            region = img[h//2:, w//2:]
        elif quadrant == "thousands":  # left bottom
            region = img[h//2:, :w//2]
        return np.sum(region < 200)  # Count dark pixels

    # Check if patterns roughly match (allowing for noise variation)
    for quadrant in ["ones", "tens", "hundreds", "thousands"]:
        dataset_count = count_quadrant_pixels(dataset_image, quadrant)
        fresh_count = count_quadrant_pixels(fresh_image, quadrant)

        # Allow 50% variation due to noise
        if dataset_count > 0 and fresh_count == 0:
            errors.append(f"Sample {i} (label {label}): {quadrant} missing in dataset")
        elif dataset_count == 0 and fresh_count > 50:  # Significant pattern in fresh but not dataset
            errors.append(f"Sample {i} (label {label}): {quadrant} extra in dataset")

if errors:
    print(f"\n⚠️  Found {len(errors)} potential issues:")
    for error in errors[:10]:  # Show first 10
        print(f"  - {error}")
else:
    print(f"\n✓ All {sample_size} checked samples appear correct!")

print("\n" + "="*60)
print("Please visually inspect: cistercian_verification.png")
print("="*60)
