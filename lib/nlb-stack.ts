import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as ec2 from 'aws-cdk-lib/aws-ec2';
import * as elbv2 from 'aws-cdk-lib/aws-elasticloadbalancingv2';

interface NlbStackProps extends cdk.StackProps {
  vpc: ec2.IVpc;
  subnets: ec2.SubnetSelection;
}

export class NlbStack extends cdk.Stack {
  public readonly nlb: elbv2.NetworkLoadBalancer;

  constructor(scope: Construct, id: string, props: NlbStackProps) {
    super(scope, id, props);

    this.nlb = new elbv2.NetworkLoadBalancer(this, 'WindowsAppNlb', {
      vpc: props.vpc,
      internetFacing: false, // internal-only
      vpcSubnets: props.subnets, // force NLB into private subnets
    });

    this.nlb.addListener('Listener', { port: 80 });
  }
}
