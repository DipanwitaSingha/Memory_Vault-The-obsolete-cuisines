import React, { useEffect, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { api } from '../services/api';
import type { SystemStatus } from '../types';

interface AwsGuideViewProps {
  status: SystemStatus | null;
}

export function AwsGuideView({ status }: AwsGuideViewProps) {
  const [setup, setSetup] = useState<{
    region: string;
    tables: Array<{ name: string; pk: string; sk: string; gsi?: string; attributes: string }>;
    pipeline: string[];
    envTemplate: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    api.getAwsSetup().then(setSetup).catch(() => {});
  }, []);

  const handleCopy = () => {
    if (!setup) return;
    navigator.clipboard?.writeText(setup.envTemplate).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-[#261811]/12 pb-8">
        <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#9A3B26]">
          Infrastructure & Transparency
        </p>
        <h1 className="mt-2 font-serif text-4xl font-medium text-[#261811] sm:text-5xl">
          AWS Architecture & Setup Guide
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#5C4738] sm:text-base">
          ANDAAZ SE is architected for AWS Amplify, Amazon S3, Amazon Transcribe, AWS Lambda,
          Amazon Bedrock, Amazon DynamoDB, API Gateway, Cognito, and CloudWatch. This page reports
          live environment detection without exposing secret keys.
        </p>
      </div>

      {/* Live service detection table */}
      {status && (
        <section className="mt-10">
          <h2 className="font-serif text-2xl font-medium text-[#261811] mb-4">
            Active Environment Status
          </h2>
          <div className="border border-[#261811]/12 bg-[#FFFDF9] divide-y divide-[#261811]/10 rounded-sm text-sm">
            {[
              ['Runtime Mode', status.mode === 'aws-live' ? 'AWS Live Mode' : 'Demo Mode (AWS credentials not configured)'],
              ['Amazon S3', status.awsServices.s3 ? 'Configured' : 'Not configured (local validation only)'],
              ['Amazon Transcribe', status.awsServices.transcribe ? 'Configured' : 'Not configured'],
              ['Amazon Bedrock', status.awsServices.bedrock ? 'Configured' : 'Not configured'],
              ['Amazon DynamoDB', status.awsServices.dynamodb ? 'Configured' : 'Not configured (DynamoDB-compatible demo store active)'],
              ['Amazon CloudWatch', status.awsServices.cloudwatch ? 'Configured' : 'Not configured'],
            ].map(([name, val]) => (
              <div key={name} className="flex flex-col sm:flex-row sm:justify-between gap-1 px-5 py-3.5">
                <span className="font-medium text-[#261811]">{name}</span>
                <span className="text-[#5C4738]">{val}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Event-driven pipeline */}
      {setup && (
        <>
          <section className="mt-12">
            <h2 className="font-serif text-2xl font-medium text-[#261811] mb-4">
              Serverless Processing Pipeline
            </h2>
            <ol className="space-y-3 border border-[#261811]/12 bg-[#F2EBE0]/60 p-6 rounded-sm text-sm leading-relaxed text-[#261811]">
              {setup.pipeline.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </section>

          <section className="mt-12">
            <h2 className="font-serif text-2xl font-medium text-[#261811] mb-4">
              Amazon DynamoDB Schema Blueprint
            </h2>
            <div className="space-y-4">
              {setup.tables.map((tbl) => (
                <div key={tbl.name} className="border border-[#261811]/12 bg-[#FFFDF9] p-5 rounded-sm">
                  <p className="font-mono text-sm font-medium text-[#9A3B26]">{tbl.name}</p>
                  <p className="mt-1 text-xs text-[#7B6655]">
                    PK: <span className="font-mono text-[#261811]">{tbl.pk}</span> · SK:{' '}
                    <span className="font-mono text-[#261811]">{tbl.sk}</span>
                    {tbl.gsi ? ` · GSIs: ${tbl.gsi}` : ''}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#5C4738]">
                    Attributes: {tbl.attributes}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-12">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-serif text-2xl font-medium text-[#261811]">
                Environment Variable Template
              </h2>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-sm border border-[#261811]/20 px-3 py-1.5 text-xs font-medium text-[#261811] hover:bg-[#F2EBE0] cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-[#3B5941]" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy template'}
              </button>
            </div>
            <pre className="overflow-x-auto rounded-sm bg-[#1F130D] p-5 font-mono text-xs leading-relaxed text-[#FAF6F0]">
              {setup.envTemplate}
            </pre>
            <p className="mt-3 text-xs text-[#7B6655]">
              Always configure credentials using IAM roles on AWS Lambda / ECS / Amplify or secret
              managers—never prefix private AWS secrets with <span className="font-mono">VITE_</span>.
            </p>
          </section>
        </>
      )}
    </div>
  );
}
