echo hello world
ls -la /tmp; pwd
sleep 1 &
make && make install || echo failed
cat file | grep -v '^#' | sort -u |& tee log
! grep -q pattern file
time ls
cd .. ; cd -
FOO=bar BAZ=1 env
echo a\ b \$HOME \"quoted\"
command -v git >/dev/null 2>&1
