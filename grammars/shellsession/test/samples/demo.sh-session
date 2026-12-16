$ git clone https://github.com/example/app.git
Cloning into 'app'...
remote: Enumerating objects: 42, done.
Receiving objects: 100% (42/42), done.
$ cd app
user@laptop:~/app$ pnpm install
Packages: +120
Done in 2.1s
user@laptop:~/app$ pnpm run build --filter=web 2>&1 | tee build.log
vite v6.0.0 building for production...
built in 812ms
user@laptop:~/app$ ls dist/ | wc -l
3
user@laptop:~/app$ if [ -f .env ]; then echo yes; else echo no; fi
no
user@laptop:~/app$ export NODE_ENV=production; node -e 'console.log(process.env.NODE_ENV)'
production
user@laptop:~/app$ curl -s localhost:3000/health \
>   -H 'Accept: application/json'
{"ok":true}
# systemctl restart nginx
$ echo $? # exit code
0
