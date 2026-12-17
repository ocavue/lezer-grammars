SELECT <-track<-station AS arrivals, <->track<->station AS peers FROM station:park;
RETURN station:north->track->station[0].title;
RETURN station:park.{title, stops: ->track->station.title};
RELATE station:park->track->[station:east, station:west];
