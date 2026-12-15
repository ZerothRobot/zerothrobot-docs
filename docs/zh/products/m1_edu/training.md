# 训练与回放

本节在开发电脑上完成。先用 3 次迭代验证训练能否启动，再正式训练。短训练只检查程序能否运行，不能用于判断行走质量。

## 1. 安装并检查环境

训练仓库在 Ubuntu 22.04 x86-64 上验证，需要 glibc 2.34 及以上版本、Git 和 [uv](https://docs.astral.sh/uv/getting-started/installation/)。推荐使用显存至少 8 GB 的 RTX 4070 Laptop GPU 或更高配置。已有仓库时直接进入对应目录。

```bash
git clone https://github.com/ZerothRobot/M1_EDU_Train_mjlab.git
cd M1_EDU_Train_mjlab
uv python install 3.12
uv sync --locked
nvidia-smi
uv run m1-edu-check --config-only
```

确认 `nvidia-smi` 列出 GPU，且显示的 CUDA 版本至少为 12.8。即使只在 CPU 上回放，`uv sync --locked` 也会安装适用于 CUDA 12.8 的 PyTorch。GPU 训练所需的 NVIDIA 驱动需单独安装。配置检查通过后，终端会显示 `base contract OK`。

## 2. 运行短训练

```bash
bash scripts/train.sh --env.scene.num-envs 2048 --agent.max-iterations 3 --agent.run-name smoke
```

`2048` 是并行仿真环境数，`3` 是策略更新次数。确认训练完成并在 `logs/rsl_rl/m1_edu_velocity_json/` 下生成带有 `smoke` 的运行目录。显存不足时可先减少并行环境数。

## 3. 正式训练与观察曲线

以下命令启动独立训练，脚本默认执行 15000 次更新。

```bash
bash scripts/train.sh --env.scene.num-envs 2048
```

在同一仓库另开终端，启动 TensorBoard，按终端显示的地址查看各次运行的曲线。

```bash
uv run tensorboard --logdir logs
```

默认每 500 次更新保存一次检查点。首次周期性保存对应 `model_499.pt`。`model_initial.pt` 是更新前的权重。归档时一并保存 `params/env.yaml`、`params/agent.yaml` 和对应的关节 JSON 版本。

## 4. 回放并选择检查点

以下命令自动选择按目录名倒序排列后首个包含数字编号检查点的运行，并加载其中编号最大的文件。核对终端打印的 `M1_EDU checkpoint` 路径，避免误选短训练结果。

```bash
uv run m1-edu-play --device cpu --viewer viser
```

打开终端给出的浏览器地址。比较不同迭代时，将 `RUN` 设为运行目录名，将 `MODEL` 设为检查点文件名。桌面窗口回放可将 `viser` 改为 `native`。

```bash
RUN='RUN_DIRECTORY_NAME'
MODEL='model_499.pt'
uv run m1-edu-play "logs/rsl_rl/m1_edu_velocity_json/$RUN/$MODEL" --device cpu --viewer viser
```

观察机器人能否保持平衡、连续迈步并跟随速度指令。若提示 `No checkpoint under`，检查是否已有数字编号的检查点。

## 5. 继续训练（可选）

在上一步设置 `RUN` 和 `MODEL` 的终端中执行以下命令，使用本仓库的 JSON 执行器模型生成的完整检查点，追加 500 次更新。保持原运行的并行环境数、GPU 数和执行器配置。

```bash
bash scripts/train.sh --env.scene.num-envs 2048 --agent.resume True \
  --agent.load-run "$RUN" --agent.load-checkpoint "$MODEL" \
  --agent.max-iterations 500
```

下一步，记录已回放的检查点路径，进入[策略准备与打包](policy.md)。
