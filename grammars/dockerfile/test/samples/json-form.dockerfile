CMD ["node", "server.js"]
CMD []
ENTRYPOINT [ "/bin/sh", "-c", \
  # comment
  "echo \"hi\"" ]
SHELL ["powershell", "-command"]
RUN ["a"]
CMD ['not', 'json']
CMD ["not", "json",]
CMD ["not json"
RUN [ -f /etc/passwd ] && echo yes
