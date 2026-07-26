# CloudQueue

CloudQueue is a portfolio demonstration of an event-driven AWS file-processing system. The public dashboard uses fictional operational data so anyone can explore the workflow without an AWS account, credentials, or cloud charges. The repository includes an AWS SAM template and Lambda handler that document how the same design can be deployed.

## Why this project

File ingestion is a common cloud workload: uploads can arrive in bursts, processing can fail, and operators need a clear view of queue depth and job status. CloudQueue separates intake from processing with a queue, records durable job state, and exposes operational metrics.

## Architecture

1. A client uploads an object to Amazon S3.
2. S3 sends an event to Amazon SQS.
3. SQS invokes an AWS Lambda processor.
4. Lambda validates the event and records status in DynamoDB.
5. CloudWatch captures logs, errors, duration, and queue health.

The queue provides back-pressure and retry behavior. A dead-letter queue receives jobs that repeatedly fail.

## Features

- Human-readable operations dashboard
- Sample upload and failed-job retry interactions
- Queue, success-rate, duration, and cost indicators
- Service-health and recent-job views
- Responsive and keyboard-accessible interface
- AWS SAM infrastructure template
- Python Lambda handler with structured logging
- No cloud credentials required for the public demo

## Technology

- Next.js, React, TypeScript, and Tailwind CSS
- AWS SAM / CloudFormation
- Amazon S3, SQS, Lambda, DynamoDB, and CloudWatch
- Python 3.12

## Local setup

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Verification

```bash
npm run lint
npm run build
```

To validate the infrastructure separately, install the AWS SAM CLI and run:

```bash
sam validate --template-file infrastructure/template.yaml
```

## Demo disclaimer

The hosted dashboard is a simulation with fictional files, metrics, service status, and costs. It does not connect to Julian Bartlett’s AWS account and does not claim that displayed activity is live.

## Potential production improvements

- Cognito or workforce SSO for operator access
- Malware scanning and file-type allowlists
- S3 lifecycle and retention policies
- CloudWatch alarms and incident notifications
- AWS X-Ray tracing
- Per-tenant isolation and rate limits
