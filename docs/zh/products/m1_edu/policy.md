# 策略准备与打包

本节在 Ubuntu 22.04 开发电脑上生成 ARM64 部署包，无需连接机器人。使用仓库附带的预编译策略库，只有修改策略库源码时才需按[编译说明](https://github.com/ZerothRobot/M1_EDU_Deploy_mjlab/blob/main/README.md)重新编译。

## 1. 准备部署仓库

先安装依赖。已有仓库时跳过 `git clone`，进入部署仓库根目录后执行后续步骤。

```bash
sudo apt update
sudo apt install git build-essential cmake libssl-dev nlohmann-json3-dev python3-venv ca-certificates openssh-client
git clone https://github.com/ZerothRobot/M1_EDU_Deploy_mjlab.git
cd M1_EDU_Deploy_mjlab
```

第 2 步选择 A 或 B。首次使用空的 `dist/walk-v1/` 路径。切换策略时，将策略准备、打包和上传命令中的 `walk-v1` 一并改成新的目录名。

## 2A. 使用示例策略

无需安装 PyTorch。解压后逐项核对校验和，所有文件均显示 `OK` 后进入第 3 步。

```bash
mkdir -p dist/walk-v1/export
tar -xzf m1-edu-example-policy.tar.gz -C dist/walk-v1/export
(cd dist/walk-v1/export && sha256sum -c SHA256SUMS)
```

## 2B. 导出自己的策略

将[回放时确认的检查点](training.md)和同一次训练的环境配置复制到部署仓库。按下表放置文件，换用其他模型时同步更换两个文件。

| 训练运行目录中的文件 | 部署仓库中的目标路径 |
| --- | --- |
| `model_<迭代号>.pt` | `training/checkpoint.pt` |
| `params/env.yaml` | `training/params/env.yaml` |

```bash
ls -l training/checkpoint.pt training/params/env.yaml
```

确认两个文件均存在。首次导出前，在部署仓库单独安装 CPU 版 PyTorch 和转换依赖。

```bash
python3 -m venv .venv
.venv/bin/python -m pip install --index-url https://download.pytorch.org/whl/cpu torch==2.6.0
.venv/bin/python -m pip install -r requirements-export.txt
```

在同一终端执行导出，工具会创建输出目录。保留生成的模型、配置、验证数据和导出报告。

```bash
.venv/bin/python scripts/export_policy.py \
  --checkpoint training/checkpoint.pt \
  --training-config training/params/env.yaml \
  --output dist/walk-v1/export
```

## 3. 打包并核对结果

两种方式都从 `policy.json` 开始打包。若自行编译了策略库，将 `prebuilt/arm64` 换成 `build-arm64`。

```bash
python3 scripts/deploy.py package --build-dir prebuilt/arm64 \
  --policy-config dist/walk-v1/export/policy.json --output dist/walk-v1/arm64
(cd dist/walk-v1/arm64 && sha256sum -c SHA256SUMS)
```

记录输出中的 `policy_source` 和 `checkpoint_sha256`，用于核对机器人加载的权重。自训练策略的 `policy_source` 为 `checkpoint.pt`，不同训练结果应通过哈希区分。打包还会生成 `arm64.tar.gz`，下一节上传时使用解压状态的 `arm64/` 目录。

| 提示 | 处理方法 |
| --- | --- |
| `output exists` | 导出目录已存在，改用新路径 |
| `choose a new package and archive name` | 检查打包目录及同名压缩包，指定未占用的输出路径 |
| `checkpoint, profile or ONNX export evidence mismatch` | 从同一次训练重新导出，保持导出目录完整 |

下一步，按[真机部署](deployment.md)核对设备条件。
