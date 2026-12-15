# M1_EDU

The test team completed M1_EDU walking policy training and deployment on the robot by following the [training README](https://github.com/ZerothRobot/M1_EDU_Train_mjlab/blob/main/README.en.md) and [deployment README](https://github.com/ZerothRobot/M1_EDU_Deploy_mjlab/blob/main/README_EN.md).

Train a biped to follow velocity commands in mjlab, replay a selected checkpoint, and package the model and configuration for the ARM64 robot. The deployment library runs inference on the CPU and produces targets for 18 joints.

![M1_EDU simulation playback](../../assets/m1-edu/simulation.gif){ width="480" }

[Compare simulation and hardware on video](https://github.com/ZerothRobot/M1_EDU_Train_mjlab/blob/main/docs/media/sim2real.mp4)

## Choose a learning path

| Goal | Read in order | Completion check |
| --- | --- | --- |
| Simulation only | [Training and playback](training.md) | Replay a specific checkpoint in a browser |
| Use the example policy | [Policy preparation and packaging](policy.md) → [Hardware deployment](deployment.md) | Match the loaded weight hash to the example |
| Use your own training run | [Training and playback](training.md) → [Policy preparation and packaging](policy.md) → [Hardware deployment](deployment.md) | Export a policy from a checkpoint and configuration from the same run, then verify the loaded policy |

## How the repositories work together

The [training repository](https://github.com/ZerothRobot/M1_EDU_Train_mjlab) saves weights and environment settings. The [deployment repository](https://github.com/ZerothRobot/M1_EDU_Deploy_mjlab) converts those files into an inference model and policy configuration. The example policy already contains the exported files, so you can skip training and conversion.

| File | Purpose |
| --- | --- |
| `model_<iteration>.pt` | Training checkpoint for playback, resuming training, or export |
| `params/env.yaml` | Environment settings from the same run, paired with the checkpoint at export |
| `policy.onnx`, `policy.json` | Inference model and deployment configuration. Keep the entire export directory for packaging |
| `arm64/` | Directory containing the library, model, configuration, and verification files for upload |

!!! note "Hardware deployment checks"
    After changing the policy or actuator configuration, verify the model, weight hash, and startup log with the actuators disabled. Evaluate walking performance separately.
