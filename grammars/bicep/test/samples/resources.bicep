resource zone 'Microsoft.Network/dnsZones@2018-05-01' existing = {
  name: 'example.org'
}
module records './records.bicep' = if (!empty(zone.name)) {
  name: 'records'
}
