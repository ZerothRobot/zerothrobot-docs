# 真机部署

先完成[策略准备与打包](policy.md)，准备好 `dist/walk-v1/arm64/` 和打包时记录的权重哈希。所有命令均在开发电脑的 `M1_EDU_Deploy_mjlab/` 目录中执行。

!!! warning "开始前检查"
    确认机器人使用兼容的 M1_EDU 固件并已完成标定。支撑好机器人，使其失能，并在重启后再次确认失能状态。安装宿主会修改开机启动配置，上传会更新机器人上的策略。无法确认固件、标定或失能状态时，请暂停操作。

## 1. 核对连接

将 `ROBOT_IP` 替换为实际地址，在同一个终端完成后续步骤。需要机器人端的 root SSH 权限。核对主机名和架构，确认连接到目标机器人。

```bash
ROBOT='root@ROBOT_IP'
ssh "$ROBOT" 'hostname && uname -m'
```

## 2. 安装配套宿主

首次部署时先安装宿主。已安装匹配版本时可直接上传策略。宿主位于 `/userdata/M1_Deploy_Host/`，负责在启动时加载策略。

```bash
HOST_PKG=$(mktemp -d)
tar -xzf userdata-host-pack.tar.gz -C "$HOST_PKG" &&
  bash "$HOST_PKG/userdata-host-pack/install-host-ssh.sh" "$ROBOT"
```

## 3. 上传策略

上传工具会校验本地文件和目标宿主。以下两条命令都成功后再重启。

```bash
python3 scripts/deploy.py upload dist/walk-v1/arm64 --robot "$ROBOT"
ssh "$ROBOT" 'test -f /userdata/M1_EDU_WALK_POLICY/SHA256SUMS && echo "Manifest found"'
```

## 4. 重启并检查加载结果

确认设备可重启。重启会断开 SSH 连接。

```bash
ssh "$ROBOT" 'reboot'
```

等待 SSH 恢复，保持失能，分别查看运行状态和最近 80 行启动日志。

```bash
ssh "$ROBOT" '/userdata/M1_Deploy_Host/bin/m1-edu-walk status'
ssh "$ROBOT" 'tail -n 80 /userdata/log/m1_edu_walk_boot.log'
```

| 检查项 | 预期结果 |
| --- | --- |
| 模型与权重 | `status` 中的模型和权重 SHA256 与打包记录一致 |
| 仓库示例策略 | 模型为 `model_14999.pt`，权重哈希前缀为 `8224a6d4b6749c44`。自训练策略以自己的记录为准 |
| 启动日志 | 包含 `'primary_torque': True` 和 `试验已就绪` |

## 5. 定位故障

- 提示安装宿主时，核对宿主包与部署仓库版本，完成第 2 步后重新上传。
- 未显示 `Manifest found` 时，检查上传返回信息及目标目录，确认上传成功后再重启。
- 权重不一致或日志缺少就绪信息时，保持失能，核对上传目录和打包记录。向[部署仓库](https://github.com/ZerothRobot/M1_EDU_Deploy_mjlab/issues)反馈时附上仓库提交号、模型名称及脱敏后的启动日志。

以上检查只确认宿主和策略的加载结果。返回 [M1_EDU 教程首页](index.md)。
