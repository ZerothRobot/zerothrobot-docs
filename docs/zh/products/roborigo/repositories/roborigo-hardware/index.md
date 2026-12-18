---
roborigo_product: true
title: roborigo-hardware
---

# Roborigo Hardware（硬件仓库）

[仓库原文 · 26619ab2](https://github.com/ZerothRobot/roborigo-hardware/blob/26619ab2429bae9c384c72436ed8510d072826a0/README.zh-CN.md)

**Roborigo 的机械设计源文件 —— 可 3D 打印的开源人形机器人。**

[**License**](https://github.com/ZerothRobot/roborigo-hardware/blob/26619ab2429bae9c384c72436ed8510d072826a0/LICENSE)
[**Hardware**](https://github.com/ZerothRobot/roborigo-hardware)
[**CAD**](https://www.solidworks.com/)
[**Project**](https://github.com/ZerothRobot/roborigo)

## 简介

本仓库是 **[Roborigo](https://github.com/ZerothRobot/roborigo)** 的硬件子仓库，包含机器人本体的机械设计源文件（SolidWorks 零件与装配体）。

Roborigo 是一台可 3D 打印的开源人形机器人，拥有 **21 个自由度**与模块化关节模组：

- **21 自由度** —— 双腿 12、躯干 1、双臂 8。
- **模块化关节模组** —— 25 N·m × 6（腿部）＋ 10 N·m × 15（手臂、腰、踝）峰值扭矩。
- **可 3D 打印** —— 结构件可由普通 FDM 3D 打印机制作。
- **供电** —— 48 V / 5 Ah 电池。
- **重量** —— 整机 **<10 kg，实测约 9.89 kg，单手可持**；URDF 模型求和约 9.55 kg（不含线束、紧固件等实物差异）。

## 仓库内容

```
roborigo-hardware/
├── BOM.xlsx                 # 参考物料清单（含价格）
└── Roborigo_V0.2/           # V0.2 机械设计（SolidWorks）
    ├── Roborigo.SLDASM      # 整机装配体
    ├── edu6.SLDASM          # EDU 版本装配体
    ├── *.SLDPRT             # 各零件源文件
    └── *.STEP               # 关节模组 STEP 参考文件
```

零件文件包括：

- **关节模组** —— 10 Nm / 25 Nm 关节模组（量产版本 V3.11-0929），含镜向版本。
- **本体结构件** —— 胸部、腰部、髋部、肩膀、上臂、前臂、大腿、膝部、小腿、脚部及各连接件。
- **安装固定件** —— 电池固定板、通信板支撑板、开发板载板与 IMU 固定件。
- **零位校准件** —— 髋部、腰部、肩部、手肘、膝盖、大腿-髋部、小腿法兰等部位的零位校准工装。
- **镜向件** —— 左右镜向零件，文件名以「镜向」开头。

## 物料清单

`BOM.xlsx` 是装一台整机的参考配置清单：

- **计算与感知** —— RDK X5（建议 8 GB）、64 GB 存储卡、BMI088 IMU。
- **运动** —— 15 × 10 N·m ＋ 6 × 25 N·m 关节模组，USB 转 CAN 信号板。
- **供电与安全** —— 48 V / 5 Ah 可拆卸电池、48 V 2.5 A 充电器、直流空气开关、25–30 A 急停开关。
- **小件** —— XT30(2+2) 线束、M2.5/M3 螺丝、销钉、平面止推轴承、鱼眼杆端关节轴承、万向节、打印耗材。

工作簿另附两张线束表：采购汇总（21 根 XT30(2+2) ＋ 1 根 XT60，合计 351 cm）与逐根明细（走向、长度、焊接方向）。

> 价格与购买链接是下单时的快照，仅供预算与选型参考；实际价格会变动，链接不构成供货承诺。

## 使用说明

1. 将本仓库与其他 Roborigo 组件仓库克隆为同级目录（参见主仓库的[目录结构说明](https://github.com/ZerothRobot/roborigo#quick-start)）。
2. 使用较新版本的 **SolidWorks** 打开 `Roborigo_V0.2/Roborigo.SLDASM`，即可查看整机装配体。
3. 结构件可导出 STL 用于 FDM 3D 打印；打印参数与材料建议将随装配指南一并提供。

权威的机器人描述文件（URDF / MJCF / 网格 / 关节定义 / 执行器参数）位于 **[roborigo-description](https://github.com/ZerothRobot/roborigo-description)** 仓库，不在本仓库中。

## 后续计划

以下资料尚未公开，计划于 **2026 年内**随全链路开放陆续提供；在补齐之前，
不能将「下载本仓库即可无歧义复刻整机」视为既成事实：

- 装配指南与校准流程
- 打印参数与材料建议
- 电子与 PCB 设计文件

## 相关仓库

| 仓库 | 职责 |
|---|---|
| **[roborigo](https://github.com/ZerothRobot/roborigo)** | 文档与仓库索引 |
| **[roborigo-description](https://github.com/ZerothRobot/roborigo-description)** | 权威机器人描述（URDF / MJCF / 网格） |
| **roborigo-appearance** | 外壳与 DIY 工具（依赖本仓库，2026 年内开放） |

## 许可证

本仓库采用 [Apache License 2.0](https://github.com/ZerothRobot/roborigo-hardware/blob/26619ab2429bae9c384c72436ed8510d072826a0/LICENSE)，与 Roborigo 主仓库保持一致。
