$ docker run \
    --rm \
    -it ubuntu bash
root@abc:/#
$ for i in 1 2 3
> do
>   echo "$i"
> done
1
2
3
$ echo a\\
a\
