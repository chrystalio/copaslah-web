pipeline {
    agent any

    environment {
        APP_NAME = "copaslah-web"
        IMAGE_NAME = "${env.DOCKER_HUB_USER}/${APP_NAME}"
        TARGET_NODE = "${env.DEPLOY_TARGET_IP}"
        SSH_CREDS = "jenkins-deploy-ssh"
        HOST_PORT = "3082"
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Build & Push') {
            steps {
                script {
                    def siteUrl = env.SITE_URL ?: "https://copaslah.example"
                    def dockerImage = docker.build(
                        "${IMAGE_NAME}:latest",
                        "--build-arg SITE_URL=${siteUrl} ."
                    )
                    docker.withRegistry('', 'docker-hub-creds') {
                        dockerImage.push()
                    }
                }
            }
        }

        stage('Deploy (via SSH)') {
            steps {
                sshagent([SSH_CREDS]) {
                    sh """
                        ssh -o StrictHostKeyChecking=no jenkins-deploy@${TARGET_NODE} "
                            docker pull ${IMAGE_NAME}:latest && \\
                            docker stop ${APP_NAME} || true && \\
                            docker rm ${APP_NAME} || true && \\
                            docker run -d \\
                                --name ${APP_NAME} \\
                                -p ${HOST_PORT}:80 \\
                                --restart unless-stopped \\
                                ${IMAGE_NAME}:latest && \\
                            docker image prune -f
                        "
                    """
                }
            }
        }
    }

    post {
        always {
            sh "docker image prune -f"
        }
        success {
            echo "Successfully deployed to http://${TARGET_NODE}:${HOST_PORT}"
        }
    }
}
