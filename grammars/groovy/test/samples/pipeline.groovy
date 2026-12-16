@Library('shared-pipeline') _

pipeline {
    agent any
    environment {
        APP = 'web'
    }
    options {
        timeout(time: 1, unit: 'HOURS')
    }
    stages {
        stage('Build') {
            steps {
                sh './gradlew build'
                sh """
                    echo building ${env.APP}
                """
            }
        }
        stage('Deploy') {
            when { branch 'main' }
            steps {
                script {
                    def targets = ['staging', 'production']
                    targets.each { target ->
                        echo "Deploying to ${target}"
                    }
                }
            }
        }
    }
    post {
        always { junit 'build/test-results/**/*.xml' }
    }
}

def call(Map config = [:]) {
    node(config.label ?: 'linux') {
        checkout scm
        withCredentials([string(credentialsId: 'token', variable: 'TOKEN')]) {
            sh 'deploy --token $TOKEN'
        }
    }
}
