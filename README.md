# Cistercian MNIST Dataset Project

cf. https://akosnikhazy.github.io/cistercian-numerals/

This project generates a MNIST-like dataset of Cistercian numerals and trains/experiments with it in Jupyter. The main notebook is the PyTorch version: `cister_MNIST_pytorch.ipynb`.

## 1) Generate the NPZ dataset first

From the project root:

```bash
python3 generate_dataset.py -n 10000 -o data/cistercian_mnist.npz
```

- `-n` controls how many numeral images are generated.
- `-o` controls the output `.npz` file path.

The generated file must exist before running the notebook.

## 2) Launch the notebook

Start Jupyter from the same project root:

```bash
jupyter notebook cister_MNIST_pytorch.ipynb
```

Then run notebook cells in order.

## Notebook data path note

In `cister_MNIST.ipynb`, the dataset loading cell should point to:

```python
data = load_data('data/cistercian_mnist.npz')
```

If your notebook currently uses an absolute local path, replace it with the relative path above.

## Notes

- Generated datasets (`data/*.npz`) and model artifacts are intentionally gitignored.
- The legacy TensorFlow notebook remains as `cister_MNIST.ipynb` for reference.

## License

MIT. See [LICENSE](LICENSE).
