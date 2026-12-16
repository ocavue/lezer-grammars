type Stage = 'dev' | 'prod'
type Config = {
  stage: Stage
  names: string[]?
}
param config Config
type Choice = Stage
  | Config
  | string
