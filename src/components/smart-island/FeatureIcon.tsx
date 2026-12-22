import {
  Activity,
  AlarmClock,
  BatteryFull,
  BatteryLow,
  Bluetooth,
  Calendar,
  Camera,
  Clock,
  CloudSun,
  Copy,
  Download,
  Flashlight,
  Headphones,
  Leaf,
  Lock,
  MapPin,
  MessageCircle,
  Mic,
  Music,
  Navigation,
  Phone,
  PhoneCall,
  Plane,
  Plug,
  Radio,
  ScanFace,
  Share2,
  ShieldCheck,
  Signal,
  SmartphoneNfc,
  Timer,
  Unplug,
  Upload,
  Usb,
  Video,
  Wifi,
  WifiHigh,
  WifiOff,
  Zap,
} from 'lucide-react';
import type { IconKey } from '../../types/smartIsland';

interface FeatureIconProps {
  name: IconKey;
  className?: string;
}

export function FeatureIcon({ name, className = 'w-4 h-4' }: FeatureIconProps) {
  switch (name) {
    case 'plug':
      return <Plug className={className} />;
    case 'unplug':
      return <Unplug className={className} />;
    case 'battery-full':
      return <BatteryFull className={className} />;
    case 'battery-low':
      return <BatteryLow className={className} />;
    case 'leaf':
      return <Leaf className={className} />;
    case 'wifi':
      return <Wifi className={className} />;
    case 'bluetooth':
      return <Bluetooth className={className} />;
    case 'plane':
      return <Plane className={className} />;
    case 'hotspot':
      return <WifiHigh className={className} />;
    case 'signal':
      return <Signal className={className} />;
    case 'nfc':
      return <SmartphoneNfc className={className} />;
    case 'headphones':
      return <Headphones className={className} />;
    case 'share':
      return <Share2 className={className} />;
    case 'gps':
      return <MapPin className={className} />;
    case 'shield':
      return <ShieldCheck className={className} />;
    case 'music':
      return <Music className={className} />;
    case 'phone':
      return <Phone className={className} />;
    case 'timer':
      return <Timer className={className} />;
    case 'nav':
      return <Navigation className={className} />;
    case 'mic':
      return <Mic className={className} />;
    case 'download':
      return <Download className={className} />;
    case 'flashlight':
      return <Flashlight className={className} />;
    case 'zap':
      return <Zap className={className} />;
    case 'alarm':
      return <AlarmClock className={className} />;
    case 'clock':
      return <Clock className={className} />;
    case 'radio':
      return <Radio className={className} />;
    case 'calendar':
      return <Calendar className={className} />;
    case 'message':
      return <MessageCircle className={className} />;
    case 'camera':
      return <Camera className={className} />;
    case 'cloud':
      return <CloudSun className={className} />;
    case 'activity':
      return <Activity className={className} />;
    case 'lock':
      return <Lock className={className} />;
    case 'usb':
      return <Usb className={className} />;
    case 'video':
      return <Video className={className} />;
    case 'scan':
      return <ScanFace className={className} />;
    case 'copy':
      return <Copy className={className} />;
    case 'upload':
      return <Upload className={className} />;
    case 'wifi-off':
      return <WifiOff className={className} />;
    case 'phone-call':
      return <PhoneCall className={className} />;
  }
}
