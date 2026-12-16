local regions = ['east', 'west'];
local service(name, port, replicas=2) = {
  name: name,
  port: port,
  replicas: replicas,
  labels: { app: name },
  endpoint:: 'http://%s:%d' % [name, port],
};

local api = service('api', 8080);
local jobs = service('worker', 9000, replicas=1);

{
  services: [api, jobs],
  endpoints: [s.endpoint for s in self.services],
  deployments: {
    [region + '-' + s.name]: s {
      labels+: { region: region },
      replicas: if region == 'east' then super.replicas * 2 else 1,
    }
    for region in regions
    for s in $.services
  },
}
