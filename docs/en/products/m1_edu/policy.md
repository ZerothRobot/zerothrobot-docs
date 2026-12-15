# Policy preparation and packaging

Build an ARM64 package on an Ubuntu 22.04 development computer without connecting to a robot. Use the bundled library. If you modify its source, follow the [build instructions](https://github.com/ZerothRobot/M1_EDU_Deploy_mjlab/blob/main/README_EN.md) to recompile it.

## 1. Set up the deployment repository

Install the dependencies. If you already have a clone, skip `git clone` and enter the deployment repository for the remaining steps.

```bash
sudo apt update
sudo apt install git build-essential cmake libssl-dev nlohmann-json3-dev python3-venv ca-certificates openssh-client
git clone https://github.com/ZerothRobot/M1_EDU_Deploy_mjlab.git
cd M1_EDU_Deploy_mjlab
```

Choose A or B for step 2. Start with a fresh `dist/walk-v1/` path. When switching policies, replace `walk-v1` throughout the preparation, packaging, and upload commands.

## 2A. Use the example policy

No PyTorch installation is needed. Extract the archive and verify each checksum. Continue to step 3 when every file reports `OK`.

```bash
mkdir -p dist/walk-v1/export
tar -xzf m1-edu-example-policy.tar.gz -C dist/walk-v1/export
(cd dist/walk-v1/export && sha256sum -c SHA256SUMS)
```

## 2B. Export your own policy

Copy the [checkpoint verified during playback](training.md) and the environment configuration from the same run into the deployment repository. Replace both files together when switching models.

| File in the training run | Destination in the deployment repository |
| --- | --- |
| `model_<iteration>.pt` | `training/checkpoint.pt` |
| `params/env.yaml` | `training/params/env.yaml` |

```bash
ls -l training/checkpoint.pt training/params/env.yaml
```

Check that both files exist. Before the first export, install CPU PyTorch and conversion dependencies in a separate deployment environment.

```bash
python3 -m venv .venv
.venv/bin/python -m pip install --index-url https://download.pytorch.org/whl/cpu torch==2.6.0
.venv/bin/python -m pip install -r requirements-export.txt
```

Run the export in the same terminal. The exporter creates the output directory. Keep the model, configuration, validation data, and export report together.

```bash
.venv/bin/python scripts/export_policy.py \
  --checkpoint training/checkpoint.pt \
  --training-config training/params/env.yaml \
  --output dist/walk-v1/export
```

## 3. Package and verify

Both paths use `policy.json` as the packaging input. Replace `prebuilt/arm64` with `build-arm64` if you compiled your own library.

```bash
python3 scripts/deploy.py package --build-dir prebuilt/arm64 \
  --policy-config dist/walk-v1/export/policy.json --output dist/walk-v1/arm64
(cd dist/walk-v1/arm64 && sha256sum -c SHA256SUMS)
```

Record `policy_source` and `checkpoint_sha256` to identify the weights loaded on the robot. For custom exports, `policy_source` is `checkpoint.pt`. Use the hash to distinguish runs. Packaging also creates `arm64.tar.gz`. Use the unpacked `arm64/` directory for upload.

| Message | Action |
| --- | --- |
| `output exists` | Choose a fresh export directory |
| `choose a new package and archive name` | Check both the package directory and archive, then choose an unused output path |
| `checkpoint, profile or ONNX export evidence mismatch` | Export again from a single run and keep the complete export directory together |

Next, check the prerequisites for [hardware deployment](deployment.md).
