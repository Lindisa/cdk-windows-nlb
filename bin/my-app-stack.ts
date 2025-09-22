import * as cdk from 'aws-cdk-lib';
import { AppStack } from '../lib/app-stack';
import { NlbStack } from '../lib/nlb-stack';
import * as ec2 from 'aws-cdk-lib/aws-ec2';
import * as iam from 'aws-cdk-lib/aws-iam';

const app = new cdk.App();
const envName = app.node.tryGetContext('env'); // pass --context env=D1dev
const config = app.node.tryGetContext(envName);

if (!config) {
  throw new Error(`No config found for environment: ${envName}`);
}

// Reuse region from context
const env = { account: process.env.CDK_DEFAULT_ACCOUNT, region: config.region };

// Import existing VPC + Subnets + SG + Role
const vpc = ec2.Vpc.fromVpcAttributes(app, `${envName}Vpc`, {
  vpcId: config.vpcId,
  availabilityZones: ['af-south-1a', 'af-south-1b'], // must match subnets
  privateSubnetIds: config.subnetIds, // or publicSubnetIds if needed
});

const sg = ec2.SecurityGroup.fromSecurityGroupId(app, `${envName}Sg`, config.securityGroupId);
const role = iam.Role.fromRoleArn(app, `${envName}Role`, config.roleArn);

// Deploy stacks
new AppStack(app, `${envName}-AppStack`, {
  env,
  vpc,
  subnets: { subnets: config.subnetIds.map((id: string) =>
    ec2.Subnet.fromSubnetId(app, `${envName}Subnet${id}`, id)) },
  securityGroup: sg,
  instanceRole: role,
});

new NlbStack(app, `${envName}-NlbStack`, {
  env,
  vpc,
  subnets: { subnets: config.subnetIds.map((id: string) =>
    ec2.Subnet.fromSubnetId(app, `${envName}Subnet${id}`, id)) },
});
