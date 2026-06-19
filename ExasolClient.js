const tls = require('tls');
const crypto = require('crypto');

class ExasolClient {

    constructor() {
        this.authData = '';
        this.host = '18.202.148.130';
        this.port = 3336;
    }

    sha1(data) {
        return crypto
            .createHash('sha1')
            .update(data, 'utf8')
            .digest('hex');
    }

    randomString(length = 10) {
        return crypto
            .randomBytes(length)
            .toString('base64')
            .replace(/[\n\r\t ]/g, '')
            .substring(0, length);
    }

    solvePOW(authData, difficulty) {

        const target = '0'.repeat(Number(difficulty));

        while (true) {

            const suffix = this.randomString(12);

            const checksum =
                this.sha1(authData + suffix);

            if (checksum.startsWith(target)) {
                return suffix;
            }
        }
    }

    start() {

        const client = tls.connect(
            {
                host: this.host,
                port: this.port,
                rejectUnauthorized: false
            },
            () => {
                console.log('Connected to server');
            }
        );

        client.setEncoding('utf8');

        client.on('data', (data) => {

            const lines = data.trim().split('\n');

            lines.forEach((line) => {

                const args = line.trim().split(' ');

                console.log('SERVER:', line);

                switch (args[0]) {

                    case 'HELO':
                        client.write('TOAKUEI\n');
                        break;

                    case 'POW':

                        this.authData = args[1];

                        const difficulty = args[2];

                        const suffix =
                            this.solvePOW(
                                this.authData,
                                difficulty
                            );

                        client.write(`${suffix}\n`);
                        break;

                    case 'NAME':
                        client.write(
                            `${this.sha1(this.authData + args[1])} Amuthan P\n`
                        );
                        break;

                    case 'MAILNUM':
                        client.write(
                            `${this.sha1(this.authData + args[1])} 1\n`
                        );
                        break;

                    case 'MAIL1':
                        client.write(
                            `${this.sha1(this.authData + args[1])} amuthanp1515@gmail.com\n`
                        );
                        break;

                    case 'SKYPE':
                        client.write(
                            `${this.sha1(this.authData + args[1])} N/A\n`
                        );
                        break;

                    case 'COUNTRY':
                        client.write(
                            `${this.sha1(this.authData + args[1])} India\n`
                        );
                        break;

                    case 'END':
                        client.write('OK\n');
                        client.end();
                        break;
                }
            });
        });

        client.on('close', () => {
            console.log('Connection Closed');
        });

        client.on('error', (err) => {
            console.log(err.message);
        });
    }
}

module.exports = ExasolClient;