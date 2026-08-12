import Docker from 'dockerode';

const docker = new Docker({ socketPath: '/var/run/docker.sock' });

export async function runContainer(imageName = 'alpine:latest', cmd = ['echo', 'Hello from inside the Docker Matrix!']) {
    try {
        console.log(`1. Pull image "${imageName}"...`);
        await new Promise((resolve, reject) => {
            docker.pull(imageName, (err, stream) => {
                if (err) return reject(err);
                docker.modem.followProgress(stream, resolve, (e) => {
                    console.log(e.status);
                });
            });
        });

        console.log("2. Creating container...");
        const container = await docker.createContainer({
            Image: imageName,
            Cmd: cmd,
            Tty: false
        });
        console.log(`Created Container ID: ${container.id}`);

        console.log("3. Start running container...");
        await container.start();

        const logs = await container.logs({ stdout: true, stderr: true });
        const logOutput = logs.toString('utf8');
        console.log("----LOGS FROM CONTAINER---");
        console.log(logOutput);
        console.log('-------------------');

        console.log("4. Remove container");
        await container.remove();
        console.log("Done!");

        return { 
            containerId: container.id,
            logs: logOutput
        };
    } catch (err) {
        console.log("Fail: ", err);
        throw err;
    }
}

