import React from "react";
import { TooltipProps } from "recharts";
import {
  ValueType,
  NameType,
} from "recharts/types/component/DefaultTooltipContent";

interface CustomPayload {
  day: string;
  ChatsClosed: number;
}

const CustomTooltip: React.FC<TooltipProps<ValueType, NameType>> = (props) => {
  const { active, payload } = props as TooltipProps<ValueType, NameType> & {
    payload?: { payload: CustomPayload }[];
  };

  if (!active || !payload || payload.length === 0) return null;

  const data = payload[0].payload;

  return (
    <div className="bg-white text-black rounded p-2 shadow text-sm">
      <p>{`${data.day}`}</p>
      <p>{`${data.ChatsClosed} Chats closed`}</p>
    </div>
  );
};

export default CustomTooltip;
