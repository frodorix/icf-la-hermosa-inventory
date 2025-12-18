# ICF La Hermosa - Deployment Guide

## Prerequisites

Before deploying the application, ensure you have the following installed and configured:

### Required Tools
- **AWS CLI** (v2.x or later)
- **AWS SAM CLI** (v1.100.0 or later)
- **Node.js** (v20.x or later)
- **Bun** (latest version)
- **AWS Account** with appropriate permissions

### AWS Permissions Required
- DynamoDB: CreateTable, PutItem, GetItem, Query, Scan, UpdateItem, DeleteItem
- Lambda: CreateFunction, UpdateFunctionCode, InvokeFunction
- API Gateway: CreateRestApi, CreateResource, CreateMethod
- IAM: CreateRole, AttachRolePolicy
- CloudFormation: CreateStack, UpdateStack, DescribeStacks

## Installation Steps

### 1. Install AWS CLI

```bash
# macOS
brew install awscli

# Linux
curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
unzip awscliv2.zip
sudo ./aws/install

# Windows
# Download and run the AWS CLI MSI installer from:
# https://awscli.amazonaws.com/AWSCLIV2.msi
```

### 2. Configure AWS Credentials

```bash
aws configure
```

Enter your:
- AWS Access Key ID
- AWS Secret Access Key
- Default region (e.g., us-east-1)
- Default output format (json)

### 3. Install AWS SAM CLI

```bash
# macOS
brew install aws-sam-cli

# Linux
pip install aws-sam-cli

# Windows
# Download and run the SAM CLI MSI installer from:
# https://github.com/aws/aws-sam-cli/releases/latest
```

### 4. Verify Installations

```bash
aws --version
sam --version
node --version
bun --version
```

## Backend Deployment

### Step 1: Install Lambda Dependencies

```bash
cd lambda
bun install
cd ..
```

### Step 2: Build Lambda Functions

```bash
cd infrastructure
sam build
```

This command:
- Compiles TypeScript to JavaScript
- Packages Lambda functions
- Prepares deployment artifacts

### Step 3: Deploy to AWS

#### First-Time Deployment (Guided)

```bash
sam deploy --guided
```

You'll be prompted for:
- **Stack Name**: `icf-la-hermosa-inventory` (or your preferred name)
- **AWS Region**: `us-east-1` (or your preferred region)
- **Parameter JWTSecret**: Enter a strong secret key (min 32 characters)
- **Confirm changes before deploy**: Y
- **Allow SAM CLI IAM role creation**: Y
- **Save arguments to configuration file**: Y

#### Subsequent Deployments

```bash
sam deploy
```

### Step 4: Get API Endpoint

After successful deployment, note the API endpoint from the outputs:

```bash
aws cloudformation describe-stacks \
  --stack-name icf-la-hermosa-inventory \
  --query 'Stacks[0].Outputs[?OutputKey==`ApiEndpoint`].OutputValue' \
  --output text
```

Example output:
```
https://abc123def4.execute-api.us-east-1.amazonaws.com/prod/
```

## Frontend Deployment

### Step 1: Install Frontend Dependencies

```bash
bun install
```

### Step 2: Configure Environment Variables

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_API_URL=https://your-api-endpoint.execute-api.us-east-1.amazonaws.com/prod
NEXT_PUBLIC_APP_NAME=ICF La Hermosa Inventory
```

Replace `your-api-endpoint` with the actual API Gateway endpoint from Step 4 above.

### Step 3: Build the Application

```bash
bun run build
```

### Step 4: Deploy to Vercel (Recommended)

#### Option A: Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

#### Option B: Vercel Dashboard

1. Go to [vercel.com](https://vercel.com)
2. Click "Add New Project"
3. Import your Git repository
4. Configure environment variables
5. Click "Deploy"

### Step 5: Deploy to AWS Amplify (Alternative)

```bash
# Install Amplify CLI
npm install -g @aws-amplify/cli

# Initialize Amplify
amplify init

# Add hosting
amplify add hosting

# Publish
amplify publish
```

## Database Initialization

### Create Default Admin User

After deployment, you need to create an initial admin user manually:

```bash
# Use AWS CLI to put an item in DynamoDB
aws dynamodb put-item \
  --table-name ICFLaHermosaInventory \
  --item '{
    "PK": {"S": "USER#admin-001"},
    "SK": {"S": "PROFILE"},
    "id": {"S": "admin-001"},
    "email": {"S": "admin@icflahermosa.com"},
    "passwordHash": {"S": "$2a$10$HASH_HERE"},
    "name": {"S": "Administrator"},
    "role": {"S": "ADMIN"},
    "createdAt": {"S": "2025-01-01T00:00:00.000Z"},
    "updatedAt": {"S": "2025-01-01T00:00:00.000Z"},
    "GSI1PK": {"S": "EMAIL#admin@icflahermosa.com"},
    "GSI1SK": {"S": "USER"}
  }'
```

**Note**: Generate the password hash using bcrypt with 10 salt rounds. You can use this Node.js script:

```javascript
const bcrypt = require('bcryptjs');
const password = 'YourSecurePassword123!';
bcrypt.hash(password, 10, (err, hash) => {
  console.log(hash);
});
```

### Initialize Default Areas

Run this script to create default church areas:

```bash
# Create a script file: scripts/init-areas.js
node scripts/init-areas.js
```

## API Gateway Configuration

### Enable CORS

CORS is automatically configured in the SAM template. If you need to modify it:

1. Go to AWS Console → API Gateway
2. Select your API
3. Click on a resource
4. Enable CORS
5. Deploy API

### Custom Domain (Optional)

#### Step 1: Request SSL Certificate

```bash
aws acm request-certificate \
  --domain-name api.icflahermosa.com \
  --validation-method DNS \
  --region us-east-1
```

#### Step 2: Create Custom Domain

```bash
aws apigatewayv2 create-domain-name \
  --domain-name api.icflahermosa.com \
  --domain-name-configurations CertificateArn=arn:aws:acm:...
```

#### Step 3: Create API Mapping

```bash
aws apigatewayv2 create-api-mapping \
  --domain-name api.icflahermosa.com \
  --api-id your-api-id \
  --stage prod
```

### Rate Limiting

Configure throttling in API Gateway:

```bash
aws apigateway update-stage \
  --rest-api-id your-api-id \
  --stage-name prod \
  --patch-operations \
    op=replace,path=/throttle/rateLimit,value=1000 \
    op=replace,path=/throttle/burstLimit,value=2000
```

## Monitoring and Logging

### Enable CloudWatch Logs

Logs are automatically enabled for Lambda functions. To view them:

```bash
# List log groups
aws logs describe-log-groups --log-group-name-prefix /aws/lambda/icf-la-hermosa

# Tail logs
sam logs --stack-name icf-la-hermosa-inventory --tail
```

### Set Up CloudWatch Alarms

```bash
# Create alarm for Lambda errors
aws cloudwatch put-metric-alarm \
  --alarm-name icf-inventory-lambda-errors \
  --alarm-description "Alert on Lambda function errors" \
  --metric-name Errors \
  --namespace AWS/Lambda \
  --statistic Sum \
  --period 300 \
  --threshold 5 \
  --comparison-operator GreaterThanThreshold \
  --evaluation-periods 1
```

### Enable X-Ray Tracing

Add to SAM template:

```yaml
Globals:
  Function:
    Tracing: Active
```

## Security Best Practices

### 1. Use AWS Secrets Manager for JWT Secret

```bash
# Create secret
aws secretsmanager create-secret \
  --name icf-inventory-jwt-secret \
  --secret-string "your-super-secret-key-min-32-chars"

# Update Lambda to use Secrets Manager
# Modify template.yaml to reference the secret
```

### 2. Enable DynamoDB Encryption

Already enabled in the template with AWS managed keys.

### 3. Implement API Key Authentication

```bash
# Create API key
aws apigateway create-api-key \
  --name icf-inventory-key \
  --enabled

# Create usage plan
aws apigateway create-usage-plan \
  --name icf-inventory-plan \
  --throttle rateLimit=100,burstLimit=200
```

### 4. Enable WAF (Web Application Firewall)

```bash
# Create WAF WebACL
aws wafv2 create-web-acl \
  --name icf-inventory-waf \
  --scope REGIONAL \
  --default-action Allow={} \
  --rules file://waf-rules.json
```

## Backup and Disaster Recovery

### Enable Point-in-Time Recovery

Already enabled in the template for DynamoDB.

### Create Backup Plan

```bash
# Create backup vault
aws backup create-backup-vault \
  --backup-vault-name icf-inventory-backup

# Create backup plan
aws backup create-backup-plan \
  --backup-plan file://backup-plan.json
```

### Export Data

```bash
# Export DynamoDB table to S3
aws dynamodb export-table-to-point-in-time \
  --table-arn arn:aws:dynamodb:region:account:table/ICFLaHermosaInventory \
  --s3-bucket icf-inventory-backups \
  --s3-prefix exports/
```

## Troubleshooting

### Common Issues

#### 1. Lambda Function Timeout

**Solution**: Increase timeout in template.yaml:
```yaml
Globals:
  Function:
    Timeout: 60
```

#### 2. DynamoDB Throttling

**Solution**: Switch to on-demand billing or increase provisioned capacity.

#### 3. CORS Errors

**Solution**: Verify CORS configuration in API Gateway and ensure OPTIONS method is enabled.

#### 4. Authentication Failures

**Solution**: Check JWT_SECRET environment variable and token expiration.

### Useful Commands

```bash
# View stack events
aws cloudformation describe-stack-events \
  --stack-name icf-la-hermosa-inventory

# Delete stack (careful!)
aws cloudformation delete-stack \
  --stack-name icf-la-hermosa-inventory

# Update Lambda function code only
sam deploy --no-confirm-changeset

# Invoke Lambda function directly
aws lambda invoke \
  --function-name ListInventoryFunction \
  --payload '{}' \
  response.json
```

## Cost Estimation

### Monthly Costs (Estimated)

- **DynamoDB**: $0-5 (on-demand, depends on usage)
- **Lambda**: $0-10 (first 1M requests free)
- **API Gateway**: $0-5 (first 1M requests $3.50)
- **CloudWatch Logs**: $0-2
- **Data Transfer**: $0-5

**Total Estimated**: $5-30/month for small to medium usage

### Cost Optimization

1. Use DynamoDB on-demand billing for unpredictable workloads
2. Enable Lambda reserved concurrency for consistent workloads
3. Set up CloudWatch log retention policies
4. Use S3 for large file storage instead of DynamoDB
5. Implement caching with CloudFront or API Gateway caching

## Support and Maintenance

### Regular Maintenance Tasks

1. **Weekly**: Review CloudWatch logs for errors
2. **Monthly**: Check AWS costs and optimize
3. **Quarterly**: Update dependencies and security patches
4. **Annually**: Review and update disaster recovery plan

### Getting Help

- AWS Support: https://console.aws.amazon.com/support
- AWS Documentation: https://docs.aws.amazon.com
- Community Forums: https://forums.aws.amazon.com

---

**Last Updated**: 2025-12-18
**Version**: 1.0.0
