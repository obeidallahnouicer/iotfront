import { Shield, Lock, Radio, Server, Key, CheckCircle2 } from 'lucide-react';
import { Card } from './ui/card';

interface SecurityStatusProps {
  wsConnected: boolean;
  mobileConnected: boolean;
  sshEnabled: boolean;
}

const SecurityStatus = ({ wsConnected, mobileConnected, sshEnabled }: SecurityStatusProps) => {
  return (
    <Card className="p-6 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5 border-primary/20">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2.5 rounded-lg bg-primary/10">
          <Shield className="w-5 h-5 text-primary" />
        </div>
        <div>
          <h3 className="font-semibold text-lg">Security Status</h3>
          <p className="text-sm text-muted-foreground">Peak security features active</p>
        </div>
      </div>
      
      <div className="space-y-4">
        {/* AES-256 Encryption */}
        <div className="flex items-start gap-3">
          <div className="mt-0.5 p-1.5 rounded bg-green-500/10">
            <Lock className="w-4 h-4 text-green-500" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="font-medium text-sm">AES-256-CBC Encryption</span>
              <CheckCircle2 className="w-4 h-4 text-green-500" />
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              All WebSocket messages encrypted end-to-end
            </p>
            <div className="mt-1.5 flex items-center gap-2">
              <code className="text-xs font-mono bg-secondary/50 px-2 py-0.5 rounded">
                256-bit key
              </code>
              <code className="text-xs font-mono bg-secondary/50 px-2 py-0.5 rounded">
                128-bit IV
              </code>
            </div>
          </div>
        </div>

        {/* WebSocket Connection */}
        <div className="flex items-start gap-3">
          <div className={`mt-0.5 p-1.5 rounded ${wsConnected ? 'bg-green-500/10' : 'bg-yellow-500/10'}`}>
            <Radio className={`w-4 h-4 ${wsConnected ? 'text-green-500' : 'text-yellow-500'}`} />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="font-medium text-sm">WebSocket Tunnel</span>
              {wsConnected ? (
                <CheckCircle2 className="w-4 h-4 text-green-500" />
              ) : (
                <div className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse" />
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              {wsConnected ? 'Secure real-time connection established' : 'Connecting to server...'}
            </p>
          </div>
        </div>

        {/* Mobile Device Connection */}
        <div className="flex items-start gap-3">
          <div className={`mt-0.5 p-1.5 rounded ${mobileConnected ? 'bg-green-500/10' : 'bg-gray-500/10'}`}>
            <Server className={`w-4 h-4 ${mobileConnected ? 'text-green-500' : 'text-gray-500'}`} />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="font-medium text-sm">Mobile Device</span>
              {mobileConnected ? (
                <CheckCircle2 className="w-4 h-4 text-green-500" />
              ) : (
                <div className="w-2 h-2 rounded-full bg-gray-500" />
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              {mobileConnected ? 'Tracking device online and transmitting' : 'Waiting for device connection'}
            </p>
          </div>
        </div>

        {/* SSH Tunnel */}
        <div className="flex items-start gap-3">
          <div className={`mt-0.5 p-1.5 rounded ${sshEnabled ? 'bg-green-500/10' : 'bg-gray-500/10'}`}>
            <Key className={`w-4 h-4 ${sshEnabled ? 'text-green-500' : 'text-gray-500'}`} />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <span className="font-medium text-sm">SSH Tunnel</span>
              {sshEnabled ? (
                <CheckCircle2 className="w-4 h-4 text-green-500" />
              ) : (
                <span className="text-xs text-muted-foreground">(Demo Mode)</span>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              {sshEnabled 
                ? 'Secure shell tunnel active with PKI authentication' 
                : 'SSH bridge available for production deployment'}
            </p>
          </div>
        </div>
      </div>

      {/* Security Badge */}
      <div className="mt-6 pt-6 border-t border-border/50">
        <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <Shield className="w-3.5 h-3.5 text-primary" />
          <span className="font-mono">
            Enterprise-grade security • Zero-trust architecture
          </span>
        </div>
      </div>
    </Card>
  );
};

export default SecurityStatus;
