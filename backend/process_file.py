import json
import logging
import os
from datetime import datetime, timezone

import boto3

logger = logging.getLogger()
logger.setLevel(logging.INFO)
dynamodb = boto3.resource("dynamodb")
table = dynamodb.Table(os.environ["JOB_TABLE"])


def handler(event, context):
    failures = []

    for record in event.get("Records", []):
        message_id = record.get("messageId", "unknown")
        try:
            body = json.loads(record["body"])
            s3_record = body["Records"][0]["s3"]
            bucket = s3_record["bucket"]["name"]
            key = s3_record["object"]["key"]

            table.put_item(
                Item={
                    "job_id": message_id,
                    "bucket": bucket,
                    "object_key": key,
                    "status": "COMPLETE",
                    "processed_at": datetime.now(timezone.utc).isoformat(),
                }
            )
            logger.info(json.dumps({"event": "file_processed", "job_id": message_id, "object_key": key}))
        except (KeyError, TypeError, json.JSONDecodeError) as error:
            logger.exception("Invalid queue message: %s", error)
            failures.append({"itemIdentifier": message_id})

    return {"batchItemFailures": failures}
