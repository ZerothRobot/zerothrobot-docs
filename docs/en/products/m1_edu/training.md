# Training and playback

Work on the development computer. Start with three iterations to check that training runs, then launch a full run. The short test cannot establish walking quality.

## 1. Set up and check the environment

The training repository was tested on Ubuntu 22.04 x86-64 with glibc 2.34 or later, Git, and [uv](https://docs.astral.sh/uv/getting-started/installation/). An RTX 4070 Laptop GPU or better with at least 8 GB of VRAM is recommended. If you already have the repository, enter its directory directly.

```bash
git clone https://github.com/ZerothRobot/M1_EDU_Train_mjlab.git
cd M1_EDU_Train_mjlab
uv python install 3.12
uv sync --locked
nvidia-smi
uv run m1-edu-check --config-only
```

Check that `nvidia-smi` lists the GPU and reports CUDA 12.8 or later. Even for CPU-only playback, `uv sync --locked` installs the PyTorch build for CUDA 12.8. Install the NVIDIA driver separately for GPU training. Look for `base contract OK` after the configuration check.

## 2. Run a short test

```bash
bash scripts/train.sh --env.scene.num-envs 2048 --agent.max-iterations 3 --agent.run-name smoke
```

`2048` sets the number of parallel environments and `3` sets the number of policy updates. Check for a completed run with `smoke` in its directory name under `logs/rsl_rl/m1_edu_velocity_json/`. Reduce the environment count if GPU memory runs out.

## 3. Train and inspect the curves

Start a separate run. The script defaults to 15,000 updates.

```bash
bash scripts/train.sh --env.scene.num-envs 2048
```

Open another terminal in the same repository. Launch TensorBoard and use the URL it prints to compare runs.

```bash
uv run tensorboard --logdir logs
```

By default, the trainer saves every 500 updates. The first periodic checkpoint is `model_499.pt`. The file `model_initial.pt` contains weights before any updates. Archive `params/env.yaml`, `params/agent.yaml`, and the matching joint JSON version with the checkpoint.

## 4. Replay and choose a checkpoint

The player searches run directories in reverse name order and loads the highest numbered checkpoint in the first matching run. Check the printed `M1_EDU checkpoint` path to avoid selecting the short test.

```bash
uv run m1-edu-play --device cpu --viewer viser
```

Open the URL printed in the terminal. To compare iterations, set `RUN` to the run directory name and `MODEL` to the checkpoint filename. Replace `viser` with `native` for desktop playback.

```bash
RUN='RUN_DIRECTORY_NAME'
MODEL='model_499.pt'
uv run m1-edu-play "logs/rsl_rl/m1_edu_velocity_json/$RUN/$MODEL" --device cpu --viewer viser
```

Observe balance, consecutive steps, and tracking of velocity commands. If you see `No checkpoint under`, check for a numerically named checkpoint.

## 5. Resume training (optional)

Run this command in the terminal where you set `RUN` and `MODEL`. It adds 500 updates to a full checkpoint created with the repository’s JSON actuator model. Keep the environment count, GPU count, and actuator configuration from the original run.

```bash
bash scripts/train.sh --env.scene.num-envs 2048 --agent.resume True \
  --agent.load-run "$RUN" --agent.load-checkpoint "$MODEL" \
  --agent.max-iterations 500
```

Next, record the path of the checkpoint you replayed and continue to [policy preparation and packaging](policy.md).
