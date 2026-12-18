---
roborigo_product: true
title: roborigo
---

# Roborigo

[仓库原文 · 63862e3a](https://github.com/ZerothRobot/roborigo/blob/63862e3afa149167451f157691ba4a8d28ec05da/README.zh-CN.md)

<div align="center">

  <p><em>Print it. Build it. Train it. Make it move. And share it.</em></p>
  <p>
    <a href="https://github.com/ZerothRobot/roborigo/blob/63862e3afa149167451f157691ba4a8d28ec05da/LICENSE"><small>许可证：Apache-2.0</small> </a>
    <small>21 自由度</small>
    <small>FDM 可打印</small>
    <small>RDK X5</small>
  </p>
</div>

---

Roborigo 是一台开源人形机器人：21 自由度、FDM 可打印结构、模块化关节模组，策略在 RDK X5 上运行。本仓库是项目索引——概览、架构说明与仓库清单。

## 演示

<table align="center">
  <tr>
    <td align="center"><img src="../../../../assets/roborigo/readmes/roborigo/roborigo-blender-build.gif" alt="Blender 装配动画" width="250"></td>
    <td align="center"><img src="../../../../assets/roborigo/readmes/roborigo/roborigo-walk-debug.gif" alt="Roborigo 实机行走" width="250"></td>
    <td align="center"><img src="../../../../assets/roborigo/readmes/roborigo/roborigo-demo-interaction.gif" alt="Roborigo 在 DDC 2026 现场" width="250"></td>
  </tr>
  <tr align="center">
    <td><sub>装配</sub></td>
    <td><sub>实机行走</sub></td>
    <td><sub>现场演示</sub></td>
  </tr>
</table>

浏览器仿真：[Hugging Face Space](https://huggingface.co/spaces/ZerothRobot/ZerothRobot-simulator)。

## 仓库索引

| 仓库 | 状态 | 职责 |
|---|---|---|
| [roborigo](https://github.com/ZerothRobot/roborigo) | 已公开 | 文档与组件索引（本仓库） |
| [roborigo-description](https://github.com/ZerothRobot/roborigo-description) | 已公开 | 机器人描述：URDF v2.2、MJCF、网格、关节限位与执行器参数 |
| [roborigo-hardware](https://github.com/ZerothRobot/roborigo-hardware) | 已公开 | V0.2 SolidWorks 零件与装配体，`BOM.xlsx` 含价格快照与逐根线束表 |
| [roborigo-retarget](https://github.com/ZerothRobot/roborigo-retarget) | 已公开 | SMPL-X／BVH 动作到关节轨迹的重定向（逆运动学） |
| [roborigo-rl-mjlab](https://github.com/ZerothRobot/roborigo-rl-mjlab) | 已公开 | 训练后端 A：mjlab ＋ MuJoCo-Warp |
| [roborigo-rl-isaaclab](https://github.com/ZerothRobot/roborigo-rl-isaaclab) | 已公开 | 训练后端 B：Isaac Lab |
| [roborigo-supermimic](https://github.com/ZerothRobot/roborigo-supermimic) | 已公开 | 面向 21 自由度本体的 SuperMimic 实现 |
| [zerothrobot-simulator](https://github.com/ZerothRobot/zerothrobot-simulator) | 已公开 | 浏览器仿真：MuJoCo WASM、ONNX Runtime Web、Three.js |
| roborigo-deploy | 未公开 | RDK X5 部署：C++17、ONNX Runtime、SocketCAN FD、浏览器控制台 |
| roborigo-pipeline | 未公开 | 跨仓库 CI、打包与分发 |
| roborigo-appearance | 未公开 | 外壳与 DIY 辅助工具 |
| roborigo-navigation | 未公开 | 导航与定位等扩展示例 |
| roborigo-PartyMimic | 未公开 | 基于 41 小时动作库的全身动作跟踪（G1、RP1） |
| roborigo-xmimic | 未公开 | JAX 实现的全身动作跟踪（G1） |
| roborigo-game | 未公开 | Unity 数字分身演示 |

## 机器人本体

| 项目 | 取值 |
|---|---|
| 自由度 | 21——双腿 12，躯干 1，双臂 8 |
| 连杆与关节 | 22 个连杆、21 个铰链关节；MJCF 另含浮动基座 |
| 质量 | URDF 模型 9.55 kg；实测 9.89 kg |
| 执行器 | 25 N·m × 6（腿部）＋ 10 N·m × 15（手臂、腰、踝） |
| 运动范围 | 多数关节 24 rad/s，踝关节 12 rad/s |
| 结构 | FDM 可打印承力件；V0.2 SolidWorks 源文件见 `roborigo-hardware` |
| 描述 | URDF（源）＋ MJCF ＋ STL 网格；关节顺序与限位见 `config/*.yaml` |
| 供电 | 48 V / 5 Ah 电池 |
| 计算平台 | RDK X5，aarch64，Ubuntu 22.04.5 LTS，ONNX Runtime 1.22.0 |

## 研发链路

```text
动作数据
  → roborigo-retarget          逆运动学 → 关节轨迹
  → roborigo-rl-mjlab / roborigo-rl-isaaclab   PPO → checkpoint
  → ONNX + 任务配置 + golden 验证资产
  → roborigo-deploy（RDK X5）  4 路 SocketCAN FD → 21 轴执行器
  → 实机验证 → 记录 → 下一轮迭代
```

`roborigo-description` 是关节顺序、限位与执行器参数的唯一权威来源，动作重定向、训练与部署共用同一组取值。

## 快速开始

```text
<工作区>/
├── roborigo/                 # 文档与索引
├── roborigo-description/     # 机器人描述
├── roborigo-hardware/        # V0.2 CAD 与 BOM
├── roborigo-retarget/        # 动作重定向
├── roborigo-rl-mjlab/        # 训练后端 A
├── roborigo-rl-isaaclab/     # 训练后端 B
├── roborigo-supermimic/      # SuperMimic 复现
└── zerothrobot-simulator/    # 浏览器仿真
```

各组件在自己的仓库中安装与运行：

```bash
git clone https://github.com/ZerothRobot/roborigo-description.git
git clone https://github.com/ZerothRobot/roborigo-rl-mjlab.git

cd roborigo-rl-mjlab
python scripts/train.py RoboRigo-Flat
```

在板端：

```bash
# 在 RDK X5 上，位于 roborigo-deploy 目录内
python3 tools/verify_deploy.py
sudo bash tools/setup_board.sh
export ROBORIGO_ORT_DIR=/opt/onnxruntime-1.22.0
bash tools/build_board.sh
bash tools/start_console.sh               # http://<板子IP>:8080
```

上机前确认机器人变体、关节映射、零位与急停。

## 文档

| 路径 | 内容 |
|---|---|
| [`docs/architecture.md`](https://github.com/ZerothRobot/roborigo/blob/63862e3afa149167451f157691ba4a8d28ec05da/docs/architecture.md) | 仓库划分、数据流与本地链接策略 |
| [`docs/naming.md`](https://github.com/ZerothRobot/roborigo/blob/63862e3afa149167451f157691ba4a8d28ec05da/docs/naming.md) | 仓库、包与资产命名规范 |
| [`THIRD_PARTY_NOTICES.md`](https://github.com/ZerothRobot/roborigo/blob/63862e3afa149167451f157691ba4a8d28ec05da/THIRD_PARTY_NOTICES.md) | 第三方组件与许可证 |
| [`LICENSE`](https://github.com/ZerothRobot/roborigo/blob/63862e3afa149167451f157691ba4a8d28ec05da/LICENSE) | Apache License 2.0 |

## 参与贡献

模块级 Issue 与 PR 请前往对应子仓库；本仓库接收索引、跨仓库文档与架构说明。复刻记录写明所基于的版本、改动内容、执行过的检查与失败项。引入第三方代码、模型或数据时同步更新 `THIRD_PARTY_NOTICES.md`。

## 许可证

Apache License 2.0。`roborigo-retarget` 与 `roborigo-supermimic` 为 MIT；第三方组件遵循各自许可证，见 [`THIRD_PARTY_NOTICES.md`](https://github.com/ZerothRobot/roborigo/blob/63862e3afa149167451f157691ba4a8d28ec05da/THIRD_PARTY_NOTICES.md)。
