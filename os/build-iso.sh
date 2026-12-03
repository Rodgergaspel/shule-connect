#!/bin/bash
# Builds Shule Connect OS: one ISO that boots PCs with BIOS or UEFI (Secure Boot too) and Intel Macs.
# Usage (as root, on Ubuntu): os/build-iso.sh path/to/ShuleConnect-amd64.deb [output.iso]
set -euo pipefail
DEB=$(readlink -f "$1"); OUT=$(readlink -f "${2:-ShuleConnectOS.iso}")
HERE=$(cd "$(dirname "$0")" && pwd)
W=${WORK:-/tmp/shuleos}; R=$W/chroot; I=$W/image
MIRROR=${MIRROR:-http://archive.ubuntu.com/ubuntu}
export DEBIAN_FRONTEND=noninteractive
mkdir -p "$W"

# 1. Base system (Ubuntu 24.04 LTS)
[ -x "$R/usr/bin/apt-get" ] || debootstrap --variant=minbase --arch=amd64 noble "$R" "$MIRROR"
cat > "$R/etc/apt/sources.list" <<EOF
deb $MIRROR noble main restricted universe multiverse
deb $MIRROR noble-updates main restricted universe multiverse
deb http://security.ubuntu.com/ubuntu noble-security main restricted universe multiverse
EOF
echo shule-pc > "$R/etc/hostname"
printf '127.0.0.1 localhost\n127.0.1.1 shule-pc\n' > "$R/etc/hosts"

for m in dev dev/pts proc sys; do mountpoint -q "$R/$m" || mount --bind "/$m" "$R/$m"; done
cleanup() { for m in sys proc dev/pts dev; do umount -lf "$R/$m" 2>/dev/null || true; done; }
trap cleanup EXIT

# 2. Packages + the Shule Connect app
cp "$HERE/packages.txt" "$R/tmp/packages.txt"; cp "$HERE/office-packages.txt" "$R/tmp/office-packages.txt" 2>/dev/null || true; cp "$HERE/apps-packages.txt" "$R/tmp/apps-packages.txt" 2>/dev/null || true
cp "$DEB" "$R/tmp/shule.deb"
chroot "$R" /bin/bash -e <<'EOF'
export DEBIAN_FRONTEND=noninteractive LANG=C.UTF-8
# no snaps, no recommended extras
printf 'APT::Install-Recommends "false";\nAPT::Install-Suggests "false";\n' > /etc/apt/apt.conf.d/99shule
dpkg --add-architecture i386
apt-get update -qq
apt-get install -y $(cat /tmp/packages.txt) zstd
# LibreOffice without optional extras keeps the ISO small enough for GitHub (under 2 GiB)
[ -s /tmp/office-packages.txt ] && apt-get install -y --no-install-recommends $(cat /tmp/office-packages.txt)
# App Center: Windows apps (Wine, 64- and 32-bit), USB sticks mount by themselves, Android window (Weston)
[ -s /tmp/apps-packages.txt ] && { apt-get install -y $(cat /tmp/apps-packages.txt) || echo "WARNING: Windows app support could not be installed"; }
# Android apps (Waydroid, from its official repository)
if curl -fsSL https://repo.waydro.id -o /tmp/waydroid-repo.sh && bash /tmp/waydroid-repo.sh -s noble && apt-get update -qq && apt-get install -y waydroid dnsmasq-base; then
  systemctl enable waydroid-container.service >/dev/null 2>&1 || true
else echo "WARNING: Android support (Waydroid) could not be installed"; fi
apt-get install -y /tmp/shule.deb
apt-get -y upgrade
locale-gen en_US.UTF-8 >/dev/null
update-locale LANG=en_US.UTF-8
ln -sf /usr/share/zoneinfo/Africa/Nairobi /etc/localtime; echo Africa/Nairobi > /etc/timezone
EOF

# 3. Settings that make it a safe, locked learning computer
install -d "$R/etc/systemd/system/getty@tty1.service.d" "$R/etc/X11/xorg.conf.d" "$R/etc/NetworkManager/conf.d" "$R/etc/systemd/logind.conf.d" "$R/etc/sudoers.d" "$R/usr/local/sbin" "$R/etc/polkit-1/rules.d"
touch "$R/etc/shule-os"
echo 'Shule Connect OS 1.0 (created by Angel)' > "$R/etc/shule-os"

# the learner account: no password, no admin rights
chroot "$R" /bin/bash -c 'id student >/dev/null 2>&1 || useradd -m -s /bin/bash -c "Student" -G audio,video,netdev,plugdev,input,render student; passwd -d student >/dev/null; passwd -l root >/dev/null'

# log the learner straight into the launcher on screen 1
cat > "$R/etc/systemd/system/getty@tty1.service.d/autologin.conf" <<'EOF'
[Service]
ExecStart=
ExecStart=-/sbin/agetty --autologin student --noclear --skip-login --nonewline --noissue %I $TERM
EOF
cat > "$R/home/student/.bash_profile" <<'EOF'
if [ -z "$DISPLAY" ] && [ "$(tty)" = /dev/tty1 ]; then
  exec startx -- -nolisten tcp vt1 -keeptty >/tmp/xorg-session.log 2>&1
fi
logout
EOF
cat > "$R/home/student/.xinitrc" <<'EOF'
xset s off -dpms
xsetroot -solid '#0E3B5C'
openbox &
command -v udiskie >/dev/null && udiskie --no-notify --no-tray --no-file-manager &
while true; do
  /opt/Shule\ Connect/shule-connect --os >/tmp/shule.log 2>&1
  sleep 1
done
EOF
touch "$R/home/student/.hushlogin"
chmod -x "$R"/etc/update-motd.d/* 2>/dev/null || true
: > "$R/etc/legal"
chroot "$R" chown -R student:student /home/student

# no switching to other screens, no killing the graphics with Ctrl+Alt+Backspace
cat > "$R/etc/X11/xorg.conf.d/10-shule.conf" <<'EOF'
Section "ServerFlags"
  Option "DontVTSwitch" "true"
  Option "DontZap" "true"
EndSection
EOF
printf '[Login]\nNAutoVTs=0\nReserveVT=0\nHandlePowerKey=poweroff\nHandleLidSwitch=suspend\n' > "$R/etc/systemd/logind.conf.d/shule.conf"
chroot "$R" systemctl mask getty@tty2.service getty@tty3.service getty@tty4.service getty@tty5.service getty@tty6.service >/dev/null 2>&1 || true
# no magic SysRq keys
echo 'kernel.sysrq = 0' > "$R/etc/sysctl.d/90-shule.conf"

# family-safe internet: Cloudflare for Families DNS for the whole computer, other DNS servers blocked
printf '[main]\ndns=none\nrc-manager=unmanaged\n' > "$R/etc/NetworkManager/conf.d/90-shule-dns.conf"
rm -f "$R/etc/resolv.conf"
printf 'nameserver 1.1.1.3\nnameserver 1.0.0.3\noptions edns0\n' > "$R/etc/resolv.conf"
cat > "$R/etc/nftables.conf" <<'EOF'
#!/usr/sbin/nft -f
flush ruleset
table inet shule {
  set family_dns4 { type ipv4_addr; elements = { 1.1.1.3, 1.0.0.3 } }
  set family_dns6 { type ipv6_addr; elements = { 2606:4700:4700::1113, 2606:4700:4700::1003 } }
  chain output {
    type filter hook output priority 0; policy accept;
    oif lo accept
    udp dport 53 ip daddr @family_dns4 accept
    tcp dport 53 ip daddr @family_dns4 accept
    udp dport 53 ip6 daddr @family_dns6 accept
    tcp dport 53 ip6 daddr @family_dns6 accept
    udp dport 53 drop
    tcp dport 53 drop
    tcp dport 853 drop
    udp dport 853 drop
  }
  chain forward {
    type filter hook forward priority 0; policy accept;
    udp dport 53 ip daddr @family_dns4 accept
    tcp dport 53 ip daddr @family_dns4 accept
    udp dport 53 ip6 daddr @family_dns6 accept
    tcp dport 53 ip6 daddr @family_dns6 accept
    udp dport 53 drop
    tcp dport 53 drop
    tcp dport 853 drop
    udp dport 853 drop
  }
}
EOF
# Android (Waydroid) starts after the firewall, so its traffic is filtered too
install -d "$R/etc/systemd/system/waydroid-container.service.d" "$R/etc/modules-load.d" "$R/etc/modprobe.d"
printf '[Unit]\nAfter=nftables.service network-online.target\n' > "$R/etc/systemd/system/waydroid-container.service.d/10-shule.conf"
echo binder_linux > "$R/etc/modules-load.d/shule-binder.conf"
echo 'options binder_linux devices=binder,hwbinder,vndbinder' > "$R/etc/modprobe.d/shule-binder.conf"
chroot "$R" systemctl enable nftables.service NetworkManager.service >/dev/null 2>&1

# let the learner account join Wi-Fi from the launcher (the launcher asks for the parent PIN first)
cat > "$R/etc/polkit-1/rules.d/50-shule-network.rules" <<'EOF'
polkit.addRule(function(action, subject) {
  if (action.id.indexOf("org.freedesktop.NetworkManager.") == 0 && subject.user == "student") return polkit.Result.YES;
  if ((action.id == "org.freedesktop.login1.power-off" || action.id == "org.freedesktop.login1.reboot" ||
       action.id == "org.freedesktop.login1.power-off-multiple-sessions" || action.id == "org.freedesktop.login1.reboot-multiple-sessions") && subject.user == "student") return polkit.Result.YES;
});
EOF

# installing to the hard drive is the only admin task the launcher can start (behind the parent PIN)
install -m 0755 "$HERE/shule-install" "$R/usr/local/sbin/shule-install"
install -m 0755 "$HERE/shule-apps" "$R/usr/local/sbin/shule-apps"
printf 'student ALL=(root) NOPASSWD: /usr/local/sbin/shule-install\nstudent ALL=(root) NOPASSWD: /usr/local/sbin/shule-apps\n' > "$R/etc/sudoers.d/shule"
chmod 0440 "$R/etc/sudoers.d/shule"

# live system: use our own learner account instead of casper's (casper's has admin rights)
cat > "$R/etc/casper.conf" <<'EOF'
export USERNAME="student"
export USERFULLNAME="Student"
export HOST="shule-pc"
export BUILD_SYSTEM="Ubuntu"
export FLAVOUR="Shule Connect OS"
EOF
rm -f "$R/usr/share/initramfs-tools/scripts/casper-bottom/"*adduser* \
      "$R/usr/share/initramfs-tools/scripts/casper-bottom/"*autologin* 2>/dev/null || true
chroot "$R" update-initramfs -u -k all

# make it smaller
chroot "$R" /bin/bash -c 'apt-get clean; rm -rf /var/lib/apt/lists/* /tmp/* /usr/share/doc/* /usr/share/man/* /var/log/*.log; find /usr/share/locale -mindepth 1 -maxdepth 1 ! -name "en*" ! -name "sw*" ! -name "fr*" -exec rm -rf {} +'
cleanup; trap - EXIT

# 4. The ISO
rm -rf "$I"; mkdir -p "$I/casper" "$I/boot/grub" "$I/EFI/boot" "$I/.disk"
KV=$(ls "$R/boot" | sed -n 's/^vmlinuz-//p' | sort -V | tail -1)
cp "$R/boot/vmlinuz-$KV" "$I/casper/vmlinuz"
cp "$R/boot/initrd.img-$KV" "$I/casper/initrd"
echo "Shule Connect OS 1.0 - created by Angel - amd64 ($(date +%Y%m%d))" > "$I/.disk/info"
mksquashfs "$R" "$I/casper/filesystem.squashfs" -noappend -comp xz -b 1M -e boot/grub -wildcards -e 'proc/*' -e 'sys/*' -e 'dev/*' -e 'run/*' -e 'tmp/*' >/dev/null
du -sx --block-size=1 "$R" | cut -f1 > "$I/casper/filesystem.size"

cat > "$I/boot/grub/grub.cfg" <<'EOF'
set timeout=4
set default=0
set color_normal=white/blue
set color_highlight=black/light-gray
search --no-floppy --set=root --file /.disk/info
menuentry "Start Shule Connect OS" {
  linux /casper/vmlinuz boot=casper quiet splash loglevel=3 fsck.mode=skip ---
  initrd /casper/initrd
}
menuentry "Start Shule Connect OS (safe graphics)" {
  linux /casper/vmlinuz boot=casper nomodeset quiet loglevel=3 fsck.mode=skip ---
  initrd /casper/initrd
}
menuentry "Start from the hard drive" {
  exit
}
EOF
cp "$I/boot/grub/grub.cfg" "$I/EFI/boot/grub.cfg"

# UEFI (Secure Boot-signed shim + grub from Ubuntu)
cp "$R/usr/lib/shim/shimx64.efi.signed.latest" "$I/EFI/boot/bootx64.efi" 2>/dev/null || cp "$R/usr/lib/shim/shimx64.efi.signed" "$I/EFI/boot/bootx64.efi"
cp "$R/usr/lib/shim/mmx64.efi" "$I/EFI/boot/mmx64.efi"
cp "$R/usr/lib/grub/x86_64-efi-signed/gcdx64.efi.signed" "$I/EFI/boot/grubx64.efi"
EFIIMG=$W/efiboot.img; rm -f "$EFIIMG"
mkfs.msdos -C "$EFIIMG" 10240 >/dev/null
mmd -i "$EFIIMG" ::/EFI ::/EFI/boot ::/EFI/ubuntu
mcopy -i "$EFIIMG" "$I/EFI/boot/bootx64.efi" "$I/EFI/boot/mmx64.efi" "$I/EFI/boot/grubx64.efi" ::/EFI/boot/
mcopy -i "$EFIIMG" "$I/boot/grub/grub.cfg" ::/EFI/boot/grub.cfg
mcopy -i "$EFIIMG" "$I/boot/grub/grub.cfg" ::/EFI/ubuntu/grub.cfg

# BIOS (older PCs and "legacy" mode)
mkdir -p "$W/biosgrub"; cat > "$W/biosgrub/grub.cfg" <<'EOF'
search --no-floppy --set=root --file /.disk/info
set prefix=($root)/boot/grub
configfile ($root)/boot/grub/grub.cfg
EOF
grub-mkstandalone -O i386-pc --format=i386-pc --output="$W/core.img" \
  --install-modules="linux normal iso9660 biosdisk memdisk search search_fs_file tar ls configfile echo test part_msdos part_gpt fat all_video gfxterm" \
  --modules="linux normal iso9660 biosdisk search search_fs_file configfile" --locales="" --fonts="" \
  "boot/grub/grub.cfg=$W/biosgrub/grub.cfg"
cat /usr/lib/grub/i386-pc/cdboot.img "$W/core.img" > "$I/boot/grub/bios.img"
cp "$EFIIMG" "$I/boot/grub/efi.img"

xorriso -as mkisofs -iso-level 3 -full-iso9660-filenames -joliet -joliet-long -rational-rock \
  -volid "SHULE_OS" -appid "Shule Connect OS" -publisher "Shule Connect" \
  -eltorito-boot boot/grub/bios.img -no-emul-boot -boot-load-size 4 -boot-info-table --eltorito-catalog boot/grub/boot.cat \
  --grub2-boot-info --grub2-mbr /usr/lib/grub/i386-pc/boot_hybrid.img \
  -eltorito-alt-boot -e boot/grub/efi.img -no-emul-boot \
  -append_partition 2 0xef "$EFIIMG" -appended_part_as_gpt \
  -output "$OUT" "$I"
ls -la "$OUT"
