import styled, { css, keyframes } from 'styled-components';

const flexCenter = css`
  display: flex;
  align-items: center;
  justify-content: center;
`;

const bounceAnimation = keyframes`
  0%, 80%, 100% {
    transform: scale(0);
    opacity: 0.7;
  }
  40% {
    transform: scale(1.0);
    opacity: 1;
  }
`;

export const ChatContainer = styled.div`
  display: flex;
  min-width: 800px; /* Increased width */
  min-height: 600px; /* Increased height */
  height: 70vh; /* Responsive height */
  max-height: 800px; /* Max height limit */
  background: #f8f9fa; /* Lighter background for the entire chat area */
  border-radius: 18px; /* Slightly more rounded corners */
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12); /* More pronounced shadow */
  overflow: hidden;
`;

export const Sidebar = styled.div`
  width: 300px; /* Slightly wider sidebar */
  border-right: 1px solid #e0e0e0; /* Softer border */
  background: #ffffff;
  display: flex;
  flex-direction: column;
  border-top-left-radius: 18px;
  border-bottom-left-radius: 18px;
`;

export const SearchContainer = styled.div`
  position: relative;
  padding: 15px; /* More padding */
  border-bottom: 1px solid #f0f0f0;

  .search-icon {
    position: absolute;
    left: 25px;
    top: 50%;
    transform: translateY(-50%);
    color: #9e9e9e;
    font-size: 16px;
  }
`;

export const SearchInput = styled.input`
  width: 100%;
  padding: 10px 10px 10px 40px; /* Adjust padding for icon */
  border-radius: 25px; /* Pill-shaped search input */
  border: 1px solid #e0e0e0;
  font-size: 15px;
  outline: none;
  background: #f5f5f5;
  transition: all 0.2s ease-in-out;

  &:focus {
    border-color: #6a1b9a; /* Deep purple focus */
    box-shadow: 0 0 0 2px rgba(106, 27, 154, 0.1);
    background: #fff;
  }
`;

export const SidebarSection = styled.div`
  font-weight: 600; /* Slightly less bold */
  padding: 12px 18px;
  background: #f0f4f8; /* Light grey-blue background */
  color: #333; /* Darker text */
  border-bottom: 1px solid #e0e0e0;
  margin-top: 0; /* Remove top margin for cleaner look */
  font-size: 0.95em;
`;

export const ThreadItem = styled.div`
  display: flex;
  align-items: center;
  padding: 14px 18px; /* More vertical padding */
  cursor: pointer;
  background: ${props => (props.active ? '#e8eaf6' : 'transparent')}; /* Lighter active state */
  font-weight: ${props => (props.active ? 600 : 400)};
  border-bottom: 1px solid #f5f5f5; /* Very light border */
  transition: background 0.2s ease-in-out, transform 0.1s ease-out;

  &:hover {
    background: ${props => (props.active ? '#e8eaf6' : '#f8f8f8')}; /* Consistent hover */
    transform: translateY(-1px); /* Subtle lift effect */
  }
`;

export const ThreadMeta = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 3px; /* Slightly more space */
  margin-left: 12px; /* Space between avatar and text */

  .thread-id-suffix {
    font-size: 11px;
    color: #a0a0a0; /* Softer grey */
  }
`;

export const ThreadName = styled.span`
  font-size: 16px;
  color: #333;
`;

export const OnlineStatus = styled.span`
  width: 9px; /* Slightly smaller */
  height: 9px;
  border-radius: 50%;
  background: ${props => (props.isOnline ? '#4caf50' : '#bdbdbd')}; /* Green for online, grey for offline */
  border: 1.5px solid #fff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  transition: background 0.2s;
  margin-left: auto; /* Push to the right */
`;

export const MainChat = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  background: #ffffff; /* White background for chat area */
  border-top-right-radius: 18px;
  border-bottom-right-radius: 18px;
`;

export const ChatHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between; /* Space out details and actions */
  padding: 15px 25px;
  background: #f0f4f8; /* Light background for header */
  border-bottom: 1px solid #e0e0e0;
  font-weight: 600;
  font-size: 1.1em;
  color: #333;
  gap: 12px;
  min-height: 60px; /* Ensure a consistent height */
`;

export const ChatHeaderDetails = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 1.1em;
`;

export const ChatHeaderActions = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
`;

export const MessagesList = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 20px 25px; /* Adjusted padding */
  display: flex;
  flex-direction: column;
  gap: 10px; /* Slightly less gap between messages */
  background: #fdfdfd; /* Very light background for messages area */

  &::-webkit-scrollbar {
    width: 7px;
  }
  &::-webkit-scrollbar-thumb {
    background-color: #e0e0e0;
    border-radius: 4px;
  }
  &::-webkit-scrollbar-track {
    background-color: #f0f0f0;
  }
`;

export const MessageBubble = styled.div`
  display: flex;
  align-items: flex-end; /* Align bubbles to the bottom of the avatar */
  gap: 8px;
  max-width: 80%; /* Max width for message bubble */

  ${props => props.isMine && css`
    flex-direction: row-reverse;
    align-self: flex-end; /* Push my messages to the right */
  `}
`;

export const MessageContent = styled.div`
  background: ${props => (props.isMine ? '#8e24aa' : '#e0e0e0')}; /* Deep purple for me, light grey for others */
  color: ${props => (props.isMine ? '#ffffff' : '#333333')};
  border-radius: 18px; /* More rounded corners for bubbles */
  padding: 10px 15px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08); /* More subtle shadow */
  max-width: 100%; /* Ensures it respects parent max-width */
  word-break: break-word;
  font-size: 15px;
  display: flex;
  flex-direction: column;

  .sender-name {
    font-size: 11px; /* Smaller sender name */
    font-weight: 600;
    color: ${props => (props.isMine ? '#e1bee7' : '#6a1b9a')}; /* Lighter purple for my name, deep purple for others' */
    margin-bottom: 2px;
  }
`;

export const MessageTimestamp = styled.div`
  font-size: 10px; /* Smaller timestamp */
  color: ${props => (props.isMine ? '#e1bee7' : '#757575')}; /* Lighter timestamp for me, darker for others */
  margin-top: 5px;
  text-align: ${props => (props.isMine ? 'right' : 'left')};
`;

export const InputBar = styled.form`
  display: flex;
  align-items: center;
  padding: 15px 25px; /* Consistent padding */
  background: #f0f4f8; /* Light background for input area */
  border-top: 1px solid #e0e0e0;
  border-bottom-right-radius: 18px;
  gap: 10px; /* Slightly more gap */
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.05); /* Soft shadow on top */

  input {
    flex: 1;
    border-radius: 20px; /* Rounded input field */
    border: 1px solid #e0e0e0;
    padding: 10px 15px;
    font-size: 15px;
    outline: none;
    background: #ffffff;
    transition: all 0.2s ease-in-out;

    &:focus {
      border-color: #8e24aa;
      box-shadow: 0 0 0 2px rgba(142, 36, 170, 0.15);
    }
  }
`;

export const IconButton = styled.button`
  background: none;
  border: none;
  font-size: 20px;
  color: #8e24aa; /* Deep purple for icons */
  cursor: pointer;
  padding: 8px;
  transition: color 0.2s, transform 0.2s;

  &:hover {
    color: #6a1b9a; /* Darker purple on hover */
    transform: scale(1.1);
  }

  &:disabled {
    color: #bdbdbd;
    cursor: not-allowed;
  }
`;

export const SendButton = styled(IconButton)`
  font-size: 20px;
  background: #8e24aa; /* Deep purple button */
  color: #fff;
  border-radius: 20px; /* Rounded button */
  padding: 10px 18px;
  box-shadow: 0 4px 12px rgba(142, 36, 170, 0.2); /* Subtle shadow for the button */
  transition: background 0.2s, box-shadow 0.2s, transform 0.2s;

  &:hover {
    background: #6a1b9a; /* Darker purple on hover */
    transform: scale(1.05) translateY(-1px);
    box-shadow: 0 6px 16px rgba(142, 36, 170, 0.25);
  }

  &:disabled {
    background: #cccccc;
    cursor: not-allowed;
    box-shadow: none;
    transform: none;
  }
`;

export const TypingIndicator = styled.div`
  font-style: italic;
  color: #9e9e9e; /* Softer grey for typing indicator */
  margin: 5px 0 0 10px;
  display: flex;
  align-items: center;
  gap: 8px; /* Spacing between dots and text */
  font-size: 0.9em;
`;

export const TypingDotsStyled = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px; /* Space between dots */
  
  &:before, &:nth-child(2), &:after { /* Target each dot */
    content: '';
    display: inline-block;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: #8e24aa; /* Deep purple dots */
    animation: ${bounceAnimation} 1.4s infinite ease-in-out both;
  }

  &:before { animation-delay: -0.32s; } /* Stagger animation */
  &:nth-child(2) { animation-delay: -0.16s; }
  &:after { animation-delay: 0s; }
`;

export const AvatarContainer = styled.div`
  width: 44px; /* Slightly larger avatars */
  height: 44px;
  border-radius: 50%;
  background: #ab47bc; /* A different shade of purple for avatars */
  color: #fff;
  ${flexCenter};
  font-weight: 600; /* Slightly less bold */
  font-size: 18px;
  flex-shrink: 0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08); /* Subtle shadow */
  overflow: hidden; /* Ensure image fits */
  
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`;