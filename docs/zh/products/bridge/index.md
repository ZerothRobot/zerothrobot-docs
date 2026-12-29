# Bridge

本页面为小桥（Zeroth Bridge）的产品文档入口，面向用户与开发者，涵盖产品概览、快速开始、操作指南、开发参考及故障排查等内容。
> **文档状态**　当前已提供产品概览，其余章节将陆续完善并发布。

## 文档目录

## 文档目录

- [**产品概览**](#bridge-overview)　了解产品定位、适用机型、整机规格、运动能力和硬件接口。
- [**电子说明书**](manual.md)　产品使用说明书，包含机器人开箱、上电基础操作以及按键说明等。
- [**操作指南**](operation.md)　提供机器人基本操作、遥控器操作、VR 遥操作及控制台使用等全流程视频教程。
- [**开发参考**](development.md)　SDK开发示例，选择运行模式，运行第一个开发示例。

<a id="bridge-overview"></a>

## 产品概览

### 产品定位

元点机器人的开源体系由两部分组成。小桥（Zeroth Bridge）是机器人本体，**OpenBridge** 是面向具身智能开发者的开源生态。

<p align="center">
  <img src="./overview.png" alt="Zeroth Bridge 小桥机器人" width="560" />
</p>

小桥是一款小型人形机器人，面向展示、教育、遥操及小物体交互，也适配家庭部署。小桥单手可拎取，低噪、轻量化，对家具和人员的潜在伤害更低，无需实验室级场地。

OpenBridge 是首个面向具身智能领域开发者的全开源生态，旨在基于最好用的具身本体，打造开放协作的开发者平台，支持全球创作者共建、共享、共创机器人能力。

- **平台属性**　OpenBridge 为机器人创新提供协作平台，降低具身机器人开发与技能创作的门槛。
- **核心载体**　开发者、爱好者和硬件合作伙伴可以使用统一的开发工具、共享训练资源与技能广场。
- **社区理念**　社区鼓励参与者自由分享、复用和改进机器人技能与技术方案，在已有成果上共同创作。

### 整机外观

<p align="center">
  <img src="./appearance.png" alt="Zeroth Bridge 整机外观（图 1）" width="48%" />
</p>

<a id="bridge-specs"></a>

### 整机规格

| 项目 | 规格 | 说明 |
| --- | --- | --- |
| 整机高度 | 88 cm | 适合展示、教育、遥操和小物体交互 |
| 肩膀高度 | 72 cm | 适合在低台面、儿童桌和地面附近展示动作 |
| 髋部高度 | 46 cm | 决定步态质心、摔倒高度和安全测试边界，也更容易给人平等、可靠的助手感 |
| 腿部长度 | 约 46 cm | 结构段长度影响布线、外壳与机械堆叠，Z 向投影长度影响站立高度和步态 |
| 手臂长度 | 31.5 cm（含拳头） | 短臂动作展示与遥操验证平台，视觉上融入家居，无压迫感 |
| 肩宽 | 22 cm | 在保留自碰撞避让空间的同时，减少对手臂工作空间的占用 |
| 整机质量 | 13 kg | 轻量化 |

### 自由度配置

小桥整机共有 **21 个自由度**，其中双臂共 8 个（每侧 4 个），腰部 1 个，双腿共 12 个（每侧 6 个）。下表按单侧列出手臂和腿部的关节配置，腰部单列。

<table width="90%">
  <thead>
    <tr>
      <th width="150" align="center">身体部位</th>
      <th width="320" align="center">名称</th>
      <th width="120" align="right">自由度</th>
      <th width="190" align="right">单轴扭矩</th>
    </tr>
  </thead>
  <tbody>
    <tr><td rowspan="2" align="center" valign="middle">单臂</td><td>肩关节</td><td align="right">3</td><td align="right">10 N·m</td></tr>
    <tr><td>肘关节</td><td align="right">1</td><td align="right">10 N·m</td></tr>
    <tr><td align="center" valign="middle">腰部</td><td>腰关节</td><td align="right">1</td><td align="right">25 N·m</td></tr>
    <tr><td rowspan="4" align="center" valign="middle">单腿</td><td rowspan="2" valign="middle">髋关节</td><td align="right">1</td><td align="right">55 N·m</td></tr>
    <tr><td align="right">2</td><td align="right">25 N·m</td></tr>
    <tr><td>膝关节</td><td align="right">1</td><td align="right">55 N·m</td></tr>
    <tr><td>踝关节</td><td align="right">2</td><td align="right">25 N·m</td></tr>
  </tbody>
</table>

### 运动与作业能力

## 当前能力

| 项目 | 当前能力 |
| --- | --- |
| 最大前进速度 | 0.6 m/s |
| 最大后退速度 | 0.3 m/s |
| 最大横向平移速度 | 0.3 m/s |
| 最大转身角速度 | 0.78 rad/s |
| 负载能力 | 支持在机器人本体上加装设备 |
| 作业任务 | 支持展示、教育、遥操作及小物体交互，可用于动作演示与开发验证 |
| 已稳定实现的动作 | 站立、行走、后手翻、低难度舞蹈 |
| 遥操作方式 | 基础遥控、VR 跟随 |

**无线连接**　手柄与 VR 设备通过蓝牙连接，业务数据通过 Wi-Fi 传输。

### 机械结构

小桥采用小型人形设计，机身苗条，整机高度为 88 cm，质量为 13 kg。关键尺寸与质量以[整机规格表](#bridge-specs)为准。

<p align="center">
  <img src="./structure.png" alt="Zeroth Bridge 机身结构" width="640" />
</p>

### 传感器与硬件接口

极客版本标配 IMU 与电机内部反馈，不搭载激光雷达或摄像头。小桥已预留相关硬件接口，支持 DIY、外观改造与第三方硬件接入。
