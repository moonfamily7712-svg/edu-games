# Usage: U=http://localhost:8000 ORCA_LOG=/tmp/orca.log FIREFOX=... GECKODRIVER=... FM=1 dbus-run-session -- xvfb-run -a bash orca.sh
# FM=1 turns on Orca's focus mode, which letter keys need. L=ko tests Korean. Serve the homepage dist folder at U first.
openbox & sleep .5
/usr/libexec/at-spi-bus-launcher --launch-immediately --a11y=1 --screen-reader=1 & sleep 1
gsettings set org.gnome.desktop.interface toolkit-accessibility true
/usr/bin/python3.12 /usr/bin/orca --replace --debug-file=$ORCA_LOG >/dev/null 2>&1 & sleep 4
GNOME_ACCESSIBILITY=1 timeout 75 node "$(dirname "$0")/orca.cjs"
