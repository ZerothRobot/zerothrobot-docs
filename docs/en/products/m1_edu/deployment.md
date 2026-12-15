# Hardware deployment

Complete [policy preparation and packaging](policy.md) first. Have `dist/walk-v1/arm64/` and the recorded checkpoint hash ready. Run every command on the development computer in `M1_EDU_Deploy_mjlab/`.

!!! warning "Before you start"
    Confirm compatible M1_EDU firmware and completed calibration. Support the robot, disable the actuators, and recheck their disabled state after reboot. Host installation changes startup configuration. Uploading updates the installed policy. Stop if firmware compatibility, calibration, or actuator state is uncertain.

## 1. Verify the connection

Replace `ROBOT_IP` with the actual address and use the same terminal throughout. The robot must allow root SSH access. Check the hostname and architecture to confirm the target.

```bash
ROBOT='root@ROBOT_IP'
ssh "$ROBOT" 'hostname && uname -m'
```

## 2. Install the matching host

Install the host before the first upload. If the matching version is already installed, proceed to upload. The host in `/userdata/M1_Deploy_Host/` loads the policy at startup.

```bash
HOST_PKG=$(mktemp -d)
tar -xzf userdata-host-pack.tar.gz -C "$HOST_PKG" &&
  bash "$HOST_PKG/userdata-host-pack/install-host-ssh.sh" "$ROBOT"
```

## 3. Upload the policy

The uploader checks the local files and the target host. Proceed to reboot only when both commands succeed.

```bash
python3 scripts/deploy.py upload dist/walk-v1/arm64 --robot "$ROBOT"
ssh "$ROBOT" 'test -f /userdata/M1_EDU_WALK_POLICY/SHA256SUMS && echo "Manifest found"'
```

## 4. Reboot and check the loaded policy

Confirm that the device can be restarted. Rebooting disconnects SSH.

```bash
ssh "$ROBOT" 'reboot'
```

Wait for SSH to return. Keep the actuators disabled and inspect the status and the last 80 lines of the startup log.

```bash
ssh "$ROBOT" '/userdata/M1_Deploy_Host/bin/m1-edu-walk status'
ssh "$ROBOT" 'tail -n 80 /userdata/log/m1_edu_walk_boot.log'
```

| Check | Expected result |
| --- | --- |
| Model and weights | The model and weight SHA256 in `status` match the packaging record |
| Bundled example | Model `model_14999.pt` with weight hash prefix `8224a6d4b6749c44`. For custom policies use your own record |
| Startup log | Contains `'primary_torque': True` and `试验已就绪` |

## 5. Troubleshoot

- If the uploader requests host installation, check that the host package matches the deployment repository version, complete step 2, and retry the upload.
- If `Manifest found` is missing, check the upload output and destination directory before rebooting.
- If the hash differs or the ready message is missing, keep the actuators disabled and check the upload path and packaging record. Include the repository commit, model name, and redacted startup log when reporting a [deployment issue](https://github.com/ZerothRobot/M1_EDU_Deploy_mjlab/issues).

These checks only confirm host and policy loading. Return to the [M1_EDU tutorial](index.md).
