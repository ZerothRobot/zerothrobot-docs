---
roborigo_product: true
title: roborigo-rl-mjlab
---

# roborigo-rl-mjlab

[Translated from Chinese · 8e204d17](https://github.com/ZerothRobot/roborigo-rl-mjlab/blob/8e204d1743294170f79f11bb5f83f5823f8bb297/README.md)

**RoboRigo reinforcement learning backend A**, based on [mjlab](https://github.com/mujocolab/mjlab) **1.6.0** and MuJoCo-Warp.

This repository defines velocity tracking, motion tracking, get-up, AMP walking and recovery tasks, rewards and environment configurations.
It uses mjlab, MuJoCo-Warp and RSL-RL as dependencies. The authoritative joint and actuator values come from
[`roborigo-description`](../roborigo-description/index.md).

## Responsibilities

| In this repository | Maintained elsewhere |
|---|---|
| Velocity tracking, motion tracking, get-up and AMP tasks | Framework code → upstream mjlab |
| Rewards, observations, termination and curricula | Robot reference values → `roborigo-description` |
| Asset integration (local MJCF and meshes) and environment configuration | Motion retargeting → `roborigo-retarget` (separate repository) |
| Training, evaluation and policy export | Hardware deployment → `roborigo-deploy` |

## Dependencies

```toml
[project]
dependencies = [
    "mjlab==1.6.0",
    "mujoco==3.11.0",
    "mujoco-warp==3.11.0",
    "warp-lang==1.16.0",
    "rsl-rl-lib==5.4.2",
    "numpy",
    "torch>=2.7.0",
    "scipy>=1.16.0",
]
```

| Dependency | Role |
|---|---|
| [mjlab](https://github.com/mujocolab/mjlab) 1.6.0 | General RL framework (Apache-2.0) for environments, managers, task registration and RL wrappers |
| [MuJoCo-Warp](https://github.com/google-deepmind/mujoco_warp) | GPU-accelerated physics |
| [RSL-RL](https://github.com/leggedrobotics/rsl_rl) `rsl-rl-lib` 5.4.2 | PPO implementation |
| [`roborigo-description`](../roborigo-description/index.md) | Reference joint order, limits and actuator parameters |

**Runtime uses local MJCF and mesh copies**, so it can run without `roborigo-description`.
See the asset section below. The description repository remains authoritative.

## Environment setup

```bash
uv sync --locked
source .venv/bin/activate
```

Check versions

```bash
python -c "import mjlab, importlib.metadata as m; print('mjlab', m.version('mjlab'))"
```

## Tasks

| Task ID | Type | Experiment (log directory) |
|---|---|---|
| `RoboRigo-Flat` | Flat-ground velocity tracking with IMU gyro | `roborigo_velocity` |
| `RoboRigo-Flat-No-IMU` | Legacy flat-ground velocity observations without IMU | `roborigo_velocity` |
| `RoboRigo-Tracking` | Motion tracking with deployable observations and IMU gyro | `roborigo_tracking` |
| `RoboRigo-Tracking-Full-State` | Legacy full-state observations | `roborigo_tracking` |
| `RoboRigo-Tracking-No-State-Estimation` | Compatibility alias for `RoboRigo-Tracking` | `roborigo_tracking` |
| `RoboRigo-GetUp` | Single get-up task with progressive training | `roborigo_getup` |
| `RoboRigo-AMP-Flat` | AMP omnidirectional walking | `roborigo_amp` |
| `RoboRigo-AMP-Flat-Recovery` | AMP fall recovery | `roborigo_amp_recovery` |

Logs go to `logs/rsl_rl/<experiment>/<timestamp>/` alongside configuration snapshots
`params/env.yaml`, `params/agent.yaml` and checkpoints `model_*.pt`.

## Usage

```bash
source .venv/bin/activate
cd roborigo-rl-mjlab

# List tasks including built-in mjlab tasks
python scripts/list_envs.py

# Train with 4096 environments by default
python scripts/train.py RoboRigo-Flat
python scripts/train.py RoboRigo-Flat --env.scene.num-envs 4 --agent.max-iterations 1 --gpu-ids '[0]'   # Smoke test

# Motion tracking requires an explicit reference motion (motion_file)
python scripts/train.py RoboRigo-Tracking \
    --motion-file src/roborigo_rl_mjlab/assets/motions/roborigo/amp_runner/walk.npz

# Playback and visualization
python scripts/play.py RoboRigo-Flat --checkpoint-file logs/rsl_rl/roborigo_velocity/<run>/model_5000.pt
python scripts/play.py RoboRigo-Tracking --agent zero      # Reference motion only

# List and play the best baseline
python scripts/play.py --list-baselines
python scripts/play.py --baseline roborigo-amp-walk-sota --viewer viser

# Task parameter overview
python scripts/train.py RoboRigo-Flat --help
```

`uv sync --locked` installs `rsl_rl_amp` from `src/` alongside the main package.
Both `import rsl_rl_amp` and `import roborigo_rl_mjlab` work without setting `PYTHONPATH=.`.

## Directory structure

```
roborigo-rl-mjlab/
├── pyproject.toml
├── README.md
├── baselines/                # Demo checkpoint and README manifest
├── scripts/
│   ├── train.py            # Training entry point with --init-checkpoint for weights-only warm starts
│   ├── play.py             # Playback and Viser visualization with --list-baselines / --baseline
│   ├── eval_amp_recovery.py # Get-up success rate and gait tracking evaluation
│   ├── validate_amp_motion.py # Validate AMP NPZ metadata, frame rate, joint limits and values
│   ├── sync_baselines.py   # Copy new best checkpoints from logs/ to baselines/
│   └── list_envs.py        # List tasks
└── src/
    ├── rsl_rl_amp/         # Isolated AMP runner preserved from the rsl_rl 2.3.1 lineage
    └── roborigo_rl_mjlab/
        ├── __init__.py     # SRC_PATH
        ├── baselines.py    # Best checkpoint registry (one entry)
        ├── assets/
        │   ├── robots/roborigo/   # roborigo_constants.py + mjcf/roborigo.xml + meshes/*.STL
        │   └── motions/
        │       ├── roborigo/amp_runner/                     # 14 retargeted E1 AMP clips
        │       ├── roborigo/amp_recovery_roborigo_20261023/ # 8 fall recovery clips
        │       └── edu3_legacy/amp_recovery/                # 6 archived Edu3 recovery clips, excluded from training
        └── tasks/
            ├── velocity/config/roborigo/    # RoboRigo-Flat
            ├── tracking/config/roborigo/    # RoboRigo-Tracking including No-State-Estimation
            ├── getup/config/roborigo/       # RoboRigo-GetUp (one unified task)
            └── amp_loco/config/roborigo/    # RoboRigo-AMP-Flat / -Recovery
```

Registration follows the original repository. Scripts in `scripts/*.py` explicitly call `import roborigo_rl_mjlab.tasks`.
The `import_packages` function in `tasks/__init__.py` imports each `config/roborigo` subpackage recursively.
The project omits the `mjlab.tasks` entry point for the reasons below.

## Design decisions

### mjlab task configuration

Task configuration uses the mjlab 1.6.0 environment and manager interfaces. This repository implements RoboRigo observations,
rewards, commands, termination and AMP extensions. Explicit imports register the tasks without a
`mjlab.tasks` entry point.

### Reference joint order

Policy actions follow **`JOINT_NAMES` from `roborigo-description`**.

```python
from roborigo_description import JOINT_NAMES, get_action_scale, get_joint_limits
```

That package defines the joint order and limits.

**Internal check.** At import time, `assets/robots/roborigo/roborigo_constants.py` checks
that all 21 MJCF hinge joints match `ROBORIGO_JOINT_NAMES` in order. A mismatch could otherwise
silently train an invalid policy. This check fails immediately and only compares data
within this repository.

### Local asset copies

`assets/robots/roborigo/` includes `mjcf/roborigo.xml` and `meshes/*.STL` copied from
`roborigo-description`. **The copies are unchanged.** They preserve `<option>` and the root body
standing height `pos="0 0 0.368"` (feet at `z=0` in the default pose). The worldbody excludes
floor and other scene geometry. The terrain supplies the ground.

The reference MJCF contains the `imu` site, `imu_quat` framequat and three sensors, `imu_ang_vel`, `imu_lin_vel` and
`imu_lin_acc`. Tasks can use `robot/imu_ang_vel`. Training resets use
`base_position=0.3617` from `roborigo-description`. The MJCF standing height of `0.368` corresponds to zero joint angles.
The model still omits sole sites,
so associated observations and rewards remain disabled.

### Observations and rewards

Task configurations retain **all original `rl_mjlab` values**, including reward weights, standard deviations,
command ranges and hyperparameters. The only differences relate to IMU and sole sites.

- Velocity tasks read actor `base_ang_vel` from `robot/imu_ang_vel`. The critic also keeps
  `base_lin_vel` (`robot/imu_lin_vel`, simulated linear velocity).
- The main `RoboRigo-Tracking` task uses deployable observations with IMU gyro and excludes
  the unmeasurable `motion_anchor_pos_b` and `base_lin_vel`. Legacy full-state observations remain available in
  `RoboRigo-Tracking-Full-State`.
- Without sole sites, observations and rewards including `foot_*`, `foot_clearance`, `foot_slip`, `soft_landing` and
  `angular_momentum` remain disabled.

> **Compatibility.** Velocity observations gain three `base_ang_vel` dimensions (71 → 74).
> `RoboRigo-Tracking` replaces anchor position with IMU gyro and retains anchor orientation.
> The dimension stays at 114 but the meaning changes. Replay legacy velocity checkpoints with
> `RoboRigo-Flat-No-IMU` and legacy tracking checkpoints with `RoboRigo-Tracking-Full-State`.

Current observation dimensions (actor / critic)

| Task | Actor | Critic |
|---|---|---|
| `RoboRigo-Flat` | 74 | 77 |
| `RoboRigo-Flat-No-IMU` | 71 | 71 |
| `RoboRigo-Tracking` | 114 | 228 |
| `RoboRigo-Tracking-Full-State` | 114 | 222 |
| `RoboRigo-Tracking-No-State-Estimation` | 114 | 228 |

> `RoboRigo-Tracking` uses the 114-dimensional mjlab training layout. The student policy in `roborigo-deploy`
> uses 120 dimensions in Isaac Lab tracking order, including anchor position and base linear velocity slots.
> With identity IMU mounting, `motion_anchor_ori_b` uses torso link orientation.
> For a non-identity rotation, use the IMU quaternion multiplied by torso yaw.

### Baseline demonstrations (`baselines/` and `baselines.py`)

`src/roborigo_rl_mjlab/baselines.py` registers the current best checkpoint for playback through
`scripts/play.py --list-baselines`, `--baseline <key>` or the Viser Baselines panel.
There is one entry.

| Key | Task | Iteration | Model copy |
|---|---|---|---|
| `roborigo-amp-walk-sota` | `RoboRigo-AMP-Flat` | 18000 | `baselines/roborigo_amp_walk_sota/model_18000.pt` |

The checkpoint comes from the 2026-10-22 AMP omnidirectional walking run with 4096 environments and 20,000 iterations.
It used the current actuator settings (legs 25 N·m, hip roll, hip yaw, torso and ankles 10 N·m).
Candidates from iterations 14000–19999 were evaluated with 128 environments × 2500 steps, deterministic actions and observation noise off.
Ranking first by falls and then by tracking error selected iteration 18000. Linear velocity error was 0.232 m/s,
yaw error was 0.436 rad/s and the policy fell once in 320,000 environment steps.

Only checkpoints trained with the current actuator settings qualify. Their tracking and stability results can be compared with
the current simulator and hardware. See [`baselines/README.md`](https://github.com/ZerothRobot/roborigo-rl-mjlab/blob/8e204d1743294170f79f11bb5f83f5823f8bb297/baselines/README.md) for evaluation and selection details.

`log_path` points to the training run under `logs/`.
`scripts/sync_baselines.py` copies from there, reporting `[missing]` and skipping absent sources.

### AMP reference data and mixed frame rates

`assets/motions/roborigo/` contains two training datasets.

| Directory | Contents | Use |
|---|---|---|
| `amp_runner/` | 14 E1 clips retargeted with whole-body ground, self-collision and hand support constraints plus source joint pose references. Covers standing, walking, running, sidestepping and turning at the original 50/60/100 Hz. | Walking data for `RoboRigo-AMP-Flat` and `RoboRigo-AMP-Flat-Recovery` |
| `amp_recovery_roborigo_20261023/` | Eight 50 Hz fall-to-stand clips cut from a 2575-frame RoboRigo sequence. | Recovery data for `RoboRigo-AMP-Flat-Recovery` |
| `../edu3_legacy/amp_recovery/` | Six Edu3 recovery clips identical to the files in the Edu3 repository. | Archived only, excluded from training |

`AMPLoader` computes the frame interval from each NPZ file's `fps`, mixing 50/60/100 Hz walking clips
with 50 Hz recovery data. It interpolates in continuous time to a fixed `amp_transition_dt` of 0.02 s.
`amp_motion_labels` and `amp_motion_weights` follow file discovery order. Recovery uses 14 walking clips and
eight get-up clips. Recovery resets require root height below 0.30 m to exclude standing frames at the end.

Validate before training. Missing `joint_names` or `body_names`, out-of-range joints or disagreement between
`joint_vel` and `gradient(joint_pos, 1/fps)` cause validation to fail.

```bash
python scripts/validate_amp_motion.py \
  src/roborigo_rl_mjlab/assets/motions/roborigo/amp_runner \
  src/roborigo_rl_mjlab/assets/motions/roborigo/amp_recovery_roborigo_20261023
python scripts/eval_amp_recovery.py \
  --checkpoint-file logs/rsl_rl/roborigo_amp_recovery/<run>/model_3000.pt \
  --mode recovery --num-envs 64 --max-steps 500
python scripts/eval_amp_recovery.py \
  --checkpoint-file logs/rsl_rl/roborigo_amp_recovery/<run>/model_3000.pt \
  --mode tracking --num-envs 64 --max-steps 500
```

### Why there is no `mjlab.tasks` entry point

The scripts register tasks through explicit imports in `scripts/*.py`. Using
`[project.entry-points."mjlab.tasks"]` in `pyproject.toml` would import this project's task package
during `import mjlab`, before mjlab finishes initializing. The task package already needs the asset module,
creating an import-order dependency. Importing another package first can break entry point loading.
mjlab **prints a warning and continues**, leaving the tasks unregistered.

### Why `rsl_rl_amp` lives in `src/`

Upstream `rsl-rl-lib` lacks AMP, so this repository carries an isolated implementation
in `src/rsl_rl_amp/`, preserved from rsl_rl 2.3.1 and used only by AMP tasks.
Its namespace is separate from `rsl_rl` 5.4.2. The original repository placed it at the root and required
`PYTHONPATH=.`. Here the package uses the standard `src/` layout so
`uv sync --locked` makes `python scripts/train.py` directly usable.

### ONNX export

The `velocity`, `tracking` and `amp_loco` runners retain ONNX export. Velocity and tracking
exports include deployment metadata in `policy.onnx`, and tracking exports bundle reference motions.
Export remains available as an optional deliverable at this stage.

## Status and plans

- ☑ Migrate all RoboRigo tasks (velocity, tracking, get-up and AMP)
- ☑ Bundle local copies of reference MJCF and meshes from `roborigo-description`
- ☑ Check joint order at import
- ☑ Smoke-test all eight registered tasks in 4096 parallel CUDA environments
- ☑ Register one best AMP omnidirectional walking checkpoint with current torque settings, `baselines/README.md` and `sync_baselines.py`
- ☑ **Correct recovery data provenance.** Archive the six Edu3 copies from `amp_recovery` under
      `assets/motions/edu3_legacy/amp_recovery/` and add eight RoboRigo fall recovery clips in
      `amp_recovery_roborigo_20261023/` (50 Hz, split from 2575 frames)
- ☑ **Mixed frame rates in AMPLoader.** Use each NPZ file's `fps`, keep 14
      `amp_runner/` E1 clips at original frame rates and filter root height for recovery resets
- ☐ **Unified AMP training and evaluation.** After the `RoboRigo-AMP-Flat-Recovery` smoke test,
      train with 4096 environments for 20,000 iterations, saving every 500. Evaluate get-up success and gait tracking.
- ☐ Declare the exact `roborigo-description` version for the assets
- ☐ Compare observation dimensions, reward terms and first-iteration metrics with the original project once for migration acceptance
- ☑ Integrate MJCF `imu` site and `imu_ang_vel`, `imu_lin_vel`, `imu_lin_acc`
- ☑ Add `robot/imu_ang_vel` to velocity actor observations
- ☑ Enable `RoboRigo-Tracking-No-State-Estimation` using MJCF `robot/imu_ang_vel`
- ☑ Smoke-test the new `RoboRigo-Tracking-Full-State` variant
- ☑ Migrate to mjlab 1.6.0, update lockfile and task API

## Related repositories

- [`roborigo-description`](../roborigo-description/index.md) — Robot description (**reference values**)
- [`roborigo-retarget`](../roborigo-retarget/index.md) — Motion retargeting pipeline (separate)
- [`roborigo-rl-isaaclab`](../roborigo-rl-isaaclab/index.md) — Alternative training backend
- `roborigo-deploy` — Policy deployment

## License

Apache License 2.0. For third-party components see [`../roborigo/THIRD_PARTY_NOTICES.md`](https://github.com/ZerothRobot/roborigo/blob/HEAD/THIRD_PARTY_NOTICES.md).
