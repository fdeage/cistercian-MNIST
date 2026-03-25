#!/usr/bin/env python3
import argparse
import os
import numpy as np
from PIL import Image, ImageDraw

# Constants
IMAGE_SIZE = 50
TRAIN_SPLIT = 0.8  # 80% train, 20% test
THICKNESS = 2
LINE_NOISE_STD = THICKNESS * 0.2
BACKGROUND_NOISE_STD = 5.0
MAX_CISTERCIAN_VALUE = 9999

# Coordinate arrays for Cistercian numerals
numbers = [
    # ones
    [
        [[25,5],[35,5]],
        [[25,15],[35,15]],
        [[25,5],[35,15]],
        [[25,15],[35,5]],
        [[25,5],[35,5],[25,15]],
        [[35,5],[35,15]],
        [[25,5],[35,5],[35,15]],
        [[25,15],[35,15],[35,5]],
        [[25,5],[35,5],[35,15],[25,15]]
    ],
    # tens
    [
        [[25,5],[15,5]],
        [[25,15],[15,15]],
        [[25,5],[15,15]],
        [[25,15],[15,5]],
        [[25,5],[15,5],[25,15]],
        [[15,5],[15,15]],
        [[25,5],[15,5],[15,15]],
        [[25,15],[15,15],[15,5]],
        [[25,5],[15,5],[15,15],[25,15]]
    ],
    # hundreds
    [
        [[25,45],[35,45]],
        [[25,35],[35,35]],
        [[25,45],[35,35]],
        [[25,35],[35,45]],
        [[25,45],[35,45],[25,35]],
        [[35,45],[35,35]],
        [[25,45],[35,45],[35,35]],
        [[25,35],[35,35],[35,45]],
        [[25,45],[35,45],[35,35],[25,35]]
    ],
    # thousands
    [
        [[25,45],[15,45]],
        [[25,35],[15,35]],
        [[25,45],[15,35]],
        [[25,35],[15,45]],
        [[25,45],[15,45],[25,35]],
        [[15,45],[15,35]],
        [[25,45],[15,45],[15,35]],
        [[25,35],[15,35],[15,45]],
        [[25,45],[15,45],[15,35],[25,35]]
    ]
]

def draw_noisy_line(draw, start, end):
    x1, y1 = start
    x2, y2 = end
    half_thickness = THICKNESS // 2

    for offset_x in range(-half_thickness, half_thickness + 1):
        for offset_y in range(-half_thickness, half_thickness + 1):
            noise_x1 = int(round(np.random.normal(0, LINE_NOISE_STD)))
            noise_y1 = int(round(np.random.normal(0, LINE_NOISE_STD)))
            noise_x2 = int(round(np.random.normal(0, LINE_NOISE_STD)))
            noise_y2 = int(round(np.random.normal(0, LINE_NOISE_STD)))

            draw.line(
                [
                    (x1 + offset_x + noise_x1, y1 + offset_y + noise_y1),
                    (x2 + offset_x + noise_x2, y2 + offset_y + noise_y2)
                ],
                fill=0,
                width=1
            )

def draw_cistercian_number(num):
    if num < 0 or num > MAX_CISTERCIAN_VALUE:
        raise ValueError(f"Number must be between 0 and {MAX_CISTERCIAN_VALUE}.")

    # Create white background image
    image = Image.new('L', (IMAGE_SIZE, IMAGE_SIZE), color=255)
    draw = ImageDraw.Draw(image)

    # Always draw middle vertical line
    draw_noisy_line(draw, (25, 5), (25, 45))

    # Convert number to string, pad to 4 digits
    str_num = str(abs(num)).zfill(4)

    # Draw the number
    for i in range(3, -1, -1):
        digit = int(str_num[3-i])

        if digit == 0:
            continue

        # Get coordinates for this digit
        coords = numbers[i][digit-1]

        # Draw each line segment
        for j in range(1, len(coords)):
            start = tuple(map(int, coords[j-1]))
            end = tuple(map(int, coords[j]))
            draw_noisy_line(draw, start, end)

    image_array = np.array(image, dtype=np.float32)
    image_array += np.random.normal(0, BACKGROUND_NOISE_STD, image_array.shape)
    image_array = np.clip(image_array, 0, 255).astype(np.uint8)
    return image_array

def generate_dataset(num_numerals=MAX_CISTERCIAN_VALUE + 1, output_path='data/cistercian_mnist.npz'):
    if num_numerals <= 0:
        raise ValueError("num_numerals must be > 0.")

    output_dir = os.path.dirname(output_path) or '.'
    os.makedirs(output_dir, exist_ok=True)

    numerals = np.arange(num_numerals, dtype=np.uint16) % (MAX_CISTERCIAN_VALUE + 1)
    images = np.zeros((num_numerals, IMAGE_SIZE, IMAGE_SIZE), dtype=np.uint8)
    labels = numerals.astype(np.uint16)

    for i, numeral in enumerate(numerals):
        if i % max(1, num_numerals // 10) == 0:
            print(f"Generating numeral {i + 1}/{num_numerals}")
        images[i] = draw_cistercian_number(int(numeral))

    # Shuffle and split train/test sets
    perm = np.random.permutation(num_numerals)
    images = images[perm]
    labels = labels[perm]

    split_idx = int(num_numerals * TRAIN_SPLIT)
    train_images = images[:split_idx]
    train_labels = labels[:split_idx]
    test_images = images[split_idx:]
    test_labels = labels[split_idx:]

    np.savez_compressed(
        output_path,
        train_images=train_images,
        train_labels=train_labels,
        test_images=test_images,
        test_labels=test_labels
    )

    print(f"Dataset saved to {output_path}")
    print(f"Train images: {len(train_images)}")
    print(f"Test images: {len(test_images)}")

def load_data(filepath='data/cistercian_mnist.npz'):
    data = np.load(filepath)
    train_images = data['train_images']
    train_labels = data['train_labels']
    test_images = data['test_images']
    test_labels = data['test_labels']
    return (train_images, train_labels), (test_images, test_labels)

def load_data_with_item(filepath='data/cistercian_mnist_item.npz'):
    data = np.load(filepath, allow_pickle=True)
    item = data['item'].item()
    train_images = item['train_images']
    train_labels = item['train_labels']
    test_images = item['test_images']
    test_labels = item['test_labels']
    return (train_images, train_labels), (test_images, test_labels)

def parse_args():
    parser = argparse.ArgumentParser(description="Generate a noisy Cistercian numeral dataset.")
    parser.add_argument(
        "-n",
        "--num-numerals",
        type=int,
        default=MAX_CISTERCIAN_VALUE + 1,
        help="Number of numeral images to generate."
    )
    parser.add_argument(
        "-o",
        "--output",
        default='data/cistercian_mnist.npz',
        help="Output .npz filepath."
    )
    return parser.parse_args()

# Run the dataset generation
if __name__ == '__main__':
    args = parse_args()
    generate_dataset(num_numerals=args.num_numerals, output_path=args.output)
