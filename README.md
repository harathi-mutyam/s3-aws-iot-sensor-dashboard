# s3-aws-iot-sensor-dashboard
s3-aws-iot-sensor-dashboard

<img width="1536" height="1024" alt="GitHub Repository Folder Tree" src="https://github.com/user-attachments/assets/20f5b4fe-d37e-4ccc-8afd-084fc0ae60d6" />


## Create the S3 data bucket
First, we need an S3 bucket to store our users' information in a file called users.json.

Remember, we will create two separate S3 buckets:
  1. Data bucket: Stores user information (users.json). - harathi-iot-dashboard-usersdata-2122026-1059
  2. Frontend bucket: Stores the React website. - harathi-iot-dashboard-front-2122026-1059


 Setting	- Value
    Bucket type	- General purpose
    
    AWS Region	- Europe (Frankfurt) eu-central-1
    
    Bucket name	- harathi-iot-dashboard-front-2122026-1059 
    
    Object Ownership -	ACLs disabled
    
    Block Public Access- 	Keep all four options enabled
    
    Bucket Versioning	- Disable for now
    
    Default encryption	- Server-side encryption with Amazon S3 managed keys (SSE-S3)

    
