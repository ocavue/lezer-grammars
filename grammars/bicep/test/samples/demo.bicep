targetScope = 'resourceGroup'

@description('Region for the storage accounts')
param location string = resourceGroup().location

@minValue(1)
@maxValue(8)
param count int = 2

var suffix = uniqueString(resourceGroup().id)

@batchSize(2)
resource stores 'Microsoft.Storage/storageAccounts@2023-05-01' = [for i in range(0, count): {
  name: 'data${suffix}${i}'
  location: location
  kind: 'StorageV2'
  sku: {
    name: 'Standard_LRS'
  }
  properties: {
    allowBlobPublicAccess: false
  }
}]

output endpoints array = [for i in range(0, count): stores[i].properties.primaryEndpoints.blob]
