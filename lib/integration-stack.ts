import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as autoscaling from 'aws-cdk-lib/aws-autoscaling';
import * as elbv2 from 'aws-cdk-lib/aws-elasticloadbalancingv2';

export interface IntegrationStackProps extends cdk.StackProps {
  asg: autoscaling.AutoScalingGroup;
  targetGroup: elbv2.INetworkTargetGroup;
}

export class IntegrationStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: IntegrationStackProps) {
    super(scope, id, props);

    props.targetGroup.addTarget(props.asg);
  }
}
