# M1_EDU

测试团队已按照[训练仓库 README](https://github.com/ZerothRobot/M1_EDU_Train_mjlab/blob/main/README.md) 和[部署仓库 README](https://github.com/ZerothRobot/M1_EDU_Deploy_mjlab/blob/main/README.md) 完成 M1_EDU 行走策略训练和真机部署。

在 mjlab 中训练双足机器人跟随速度指令行走，回放指定检查点，再将模型和配置打包用于 ARM64 机器人。部署库在 CPU 上执行推理，输出 18 个关节目标。

![M1_EDU 仿真回放](../../assets/m1-edu/simulation.gif){ width="480" }

[查看仿真与真机对比视频](https://github.com/ZerothRobot/M1_EDU_Train_mjlab/blob/main/docs/media/sim2real.mp4)

## 选择学习路径

| 学习目标 | 阅读顺序 | 完成标志 |
| --- | --- | --- |
| 只进行仿真 | [训练与回放](training.md) | 能指定检查点并在浏览器中回放 |
| 使用示例策略 | [策略准备与打包](policy.md) → [真机部署](deployment.md) | 机器人加载的权重哈希与示例一致 |
| 使用自己的训练结果 | [训练与回放](training.md) → [策略准备与打包](policy.md) → [真机部署](deployment.md) | 从同一次训练导出策略并核对加载结果 |

## 两个仓库如何配合

[训练仓库](https://github.com/ZerothRobot/M1_EDU_Train_mjlab)保存训练权重和环境配置。[部署仓库](https://github.com/ZerothRobot/M1_EDU_Deploy_mjlab)使用这两个文件导出推理模型和策略配置。示例策略已包含导出结果，可以跳过训练和模型转换。

| 文件 | 用途 |
| --- | --- |
| `model_<迭代号>.pt` | 保存训练检查点，供回放、继续训练或导出使用 |
| `params/env.yaml` | 记录该次训练的环境配置，导出时与检查点配对 |
| `policy.onnx`、`policy.json` | 分别提供推理模型与部署配置，打包时保留整个导出目录 |
| `arm64/` | 包含策略库、模型、配置与校验文件，供上传工具读取 |

!!! note "真机部署检查"
    更换策略或调整执行器配置后，请在机器人失能状态下核对模型、权重哈希和启动日志，再单独验证行走表现。
