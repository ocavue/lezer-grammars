RUN apt-get update && apt-get install -y curl
RUN --mount=type=cache,target=/root/.cache --network=none pip install -r requirements.txt
RUN echo "hello $USER" 'single $USER' ${HOME:-/root}
RUN echo "escaped \" quote" a\ b don\'t
CMD node server.js
ENTRYPOINT exec top -b
